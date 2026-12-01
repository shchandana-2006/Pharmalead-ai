import {
  OrganizationType,
  PriorityLevel,
  QualifiedLeadRecord,
  UrgencyLevel,
} from '../types/pharma';

interface DashboardChartsProps {
  leads: QualifiedLeadRecord[];
}

export function DashboardCharts({ leads }: DashboardChartsProps) {
  const totalCount = leads.length;
  const safeDenom = Math.max(1, totalCount);

  // 1. Urgency-wise Lead Distribution
  const urgencyOrder: Array<{
    level: UrgencyLevel;
    indicator: string;
    barClass: string;
    textClass: string;
  }> = [
    {
      level: 'Immediately',
      indicator: 'Immediately – Critical',
      barClass: 'bg-red-600',
      textClass: 'text-red-700',
    },
    {
      level: 'Within a week',
      indicator: 'Within a week – Urgent',
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    },
    {
      level: 'Within a month',
      indicator: 'Within a month – Normal',
      barClass: 'bg-blue-600',
      textClass: 'text-blue-700',
    },
    {
      level: 'Later',
      indicator: 'Later – Low urgency',
      barClass: 'bg-slate-400',
      textClass: 'text-slate-600',
    },
  ];

  const urgencyData = urgencyOrder.map((u) => {
    const count = leads.filter((l) => l.urgency === u.level).length;
    return {
      ...u,
      count,
      pct: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    };
  });

  // 2. Leads by Priority
  const priorityOrder: Array<{ key: PriorityLevel; barClass: string }> = [
    { key: 'High Priority', barClass: 'bg-red-600' },
    { key: 'Medium Priority', barClass: 'bg-amber-500' },
    { key: 'Low Priority', barClass: 'bg-slate-500' },
  ];

  const priorityData = priorityOrder.map((p) => {
    const count = leads.filter((l) => l.qualification.priority === p.key).length;
    return {
      ...p,
      count,
      pct: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    };
  });

  // 3. Enquiries by Organization Type
  const orgTypes: OrganizationType[] = ['Hospital', 'Distributor', 'Laboratory', 'Pharmacy'];
  const orgData = orgTypes.map((org) => {
    const count = leads.filter((l) => l.organizationType === org).length;
    return {
      org,
      count,
      pct: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    };
  });
  const maxOrgCount = Math.max(1, ...orgData.map((d) => d.count));

  // 4. Product-wise Enquiries (top 5 products)
  const productCounts = new Map<string, number>();
  leads.forEach((l) => {
    productCounts.set(l.productName, (productCounts.get(l.productName) ?? 0) + 1);
  });
  const productData = Array.from(productCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxProductCount = Math.max(1, ...productData.map((d) => d.count));

  // 5. Lead Assignment Status (Donut SVG)
  const assignedCount = leads.filter((l) => l.assignmentStatus === 'Assigned').length;
  const reassignedCount = leads.filter((l) => l.assignmentStatus === 'Reassigned').length;
  const unassignedCount = leads.filter((l) => l.assignmentStatus === 'Unassigned').length;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const assignedLen = totalCount > 0 ? (assignedCount / safeDenom) * circumference : 0;
  const reassignedLen = totalCount > 0 ? (reassignedCount / safeDenom) * circumference : 0;
  const unassignedLen = totalCount > 0 ? (unassignedCount / safeDenom) * circumference : 0;

  return (
    <div className="space-y-6">
      {/* Urgency-wise Lead Distribution (Full-Width Prominent Chart) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Urgency-wise Lead Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Primary triage breakdown across Critical, Urgent, Normal, and Low urgency timelines
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {totalCount} enquiries
          </span>
        </div>

        <div className="h-3 w-full rounded-full overflow-hidden bg-slate-100 flex mb-6">
          {totalCount > 0 &&
            urgencyData.map((item) =>
              item.count > 0 ? (
                <div
                  key={item.level}
                  style={{ width: `${(item.count / safeDenom) * 100}%` }}
                  className={`${item.barClass} transition-all duration-200`}
                  title={`${item.indicator}: ${item.count} (${item.pct}%)`}
                />
              ) : null
            )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {urgencyData.map((item) => (
            <div key={item.level} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={`font-semibold ${item.textClass}`}>{item.indicator}</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {item.count} ({item.pct}%)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                <div
                  className={`h-full ${item.barClass} rounded-sm transition-all duration-200`}
                  style={{ width: totalCount > 0 ? `${(item.count / safeDenom) * 100}%` : '0%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Leads by Priority */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Leads by Priority
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                High (75–100) · Medium (40–74) · Low (0–39)
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {totalCount} total
            </span>
          </div>

          <div className="h-3 w-full rounded-full overflow-hidden bg-slate-100 flex mb-6">
            {totalCount > 0 &&
              priorityData.map((item) =>
                item.count > 0 ? (
                  <div
                    key={item.key}
                    style={{ width: `${(item.count / safeDenom) * 100}%` }}
                    className={`${item.barClass} transition-all duration-200`}
                    title={`${item.key}: ${item.count} (${item.pct}%)`}
                  />
                ) : null
              )}
          </div>

          <div className="space-y-4">
            {priorityData.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{item.key}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {item.count} leads · {item.pct}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className={`h-full ${item.barClass} rounded-sm`}
                    style={{ width: totalCount > 0 ? `${(item.count / safeDenom) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Chart 2: Enquiries by Organization Type */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Enquiries by Organization Type
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inbound demand by healthcare buyer segment
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">4 segments</span>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-44 pt-4 pb-2 border-b border-slate-100">
            {orgData.map((item) => {
              const heightPct =
                item.count > 0 ? Math.max(8, Math.round((item.count / maxOrgCount) * 100)) : 0;
              return (
                <div key={item.org} className="flex flex-col items-center justify-end h-full gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[48px] bg-slate-100 rounded-t-md h-28 flex items-end overflow-hidden">
                    {heightPct > 0 && (
                      <div
                        className="w-full bg-blue-600 hover:bg-blue-700 transition-colors rounded-t-md"
                        style={{ height: `${heightPct}%` }}
                        title={`${item.org}: ${item.count} enquiries (${item.pct}%)`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-4 pt-2.5 text-center">
            {orgData.map((item) => (
              <div key={item.org}>
                <p className="text-xs font-medium text-slate-700 truncate">{item.org}</p>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">{item.pct}%</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chart 3: Product-wise Enquiries */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Product-wise Enquiries
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Most requested pharmaceutical products &amp; diagnostics
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {productData.length > 0 ? `Top ${productData.length}` : '0 products'}
            </span>
          </div>

          {productData.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-500">
                No product enquiries submitted yet. Submit a Customer Enquiry to see product demand.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {productData.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-800 font-medium truncate" title={item.name}>
                      {item.name}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-sky-600 rounded-sm transition-all duration-200"
                      style={{ width: `${Math.round((item.count / maxProductCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Chart 4: Lead Assignment Status */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Lead Assignment Status
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Routing coverage across sales representatives
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {totalCount > 0 ? Math.round(((assignedCount + reassignedCount) / totalCount) * 100) : 0}%
              routed
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="16"
                />
                {assignedCount > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="16"
                    strokeDasharray={`${assignedLen} ${circumference}`}
                    strokeDashoffset={0}
                  />
                )}
                {reassignedCount > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="16"
                    strokeDasharray={`${reassignedLen} ${circumference}`}
                    strokeDashoffset={-assignedLen}
                  />
                )}
                {unassignedCount > 0 && (
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="16"
                    strokeDasharray={`${unassignedLen} ${circumference}`}
                    strokeDashoffset={-(assignedLen + reassignedLen)}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {totalCount}
                </span>
                <span className="text-[11px] text-slate-500">Enquiries</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-xs bg-blue-700 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-800">Assigned</span>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {assignedCount}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-xs bg-sky-600 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-800">Reassigned</span>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {reassignedCount}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-xs bg-amber-600 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-800">Pending (Unassigned)</span>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {unassignedCount}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
