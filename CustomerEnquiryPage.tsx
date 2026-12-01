import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Lock, X } from 'lucide-react';
import { COMMON_PHARMA_PRODUCTS } from '../data/sampleData';
import {
  CustomerEnquiryInput,
  OrganizationType,
  PurchaseReadiness,
  QualifiedLeadRecord,
  UrgencyLevel,
} from '../types/pharma';

interface CustomerEnquiryPageProps {
  onSubmitEnquiry: (input: CustomerEnquiryInput) => Promise<QualifiedLeadRecord>;
}

interface FormErrors {
  organizationName?: string;
  contactPersonName?: string;
  email?: string;
  phone?: string;
  productName?: string;
  requiredQuantity?: string;
}

const INITIAL_FORM: CustomerEnquiryInput = {
  organizationName: '',
  contactPersonName: '',
  email: '',
  phone: '',
  organizationType: 'Hospital',
  productName: '',
  requiredQuantity: 500,
  urgency: 'Within a week',
  estimatedBudget: '',
  purchaseReadiness: 'Ready to purchase',
  additionalRequirements: '',
};

export function CustomerEnquiryPage({ onSubmitEnquiry }: CustomerEnquiryPageProps) {
  const [form, setForm] = useState<CustomerEnquiryInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!form.organizationName.trim()) {
      nextErrors.organizationName = 'Hospital or company name is required.';
    }
    if (!form.contactPersonName.trim()) {
      nextErrors.contactPersonName = 'Contact person name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid business email address.';
    }
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Enter a valid contact phone number.';
    }
    if (!form.productName.trim() || !COMMON_PHARMA_PRODUCTS.includes(form.productName as (typeof COMMON_PHARMA_PRODUCTS)[number])) {
      nextErrors.productName = 'Please select a product from the dropdown.';
    }
    if (!form.requiredQuantity || Number.isNaN(form.requiredQuantity) || form.requiredQuantity < 1) {
      nextErrors.requiredQuantity = 'Enter a required quantity of at least 1 unit.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await onSubmitEnquiry({
        ...form,
        organizationName: form.organizationName.trim(),
        contactPersonName: form.contactPersonName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        productName: form.productName.trim(),
        estimatedBudget: form.estimatedBudget?.trim() || '',
        additionalRequirements: form.additionalRequirements?.trim() || '',
      });

      setSubmittedEnquiryId(created.id);
      setForm(INITIAL_FORM);
      setErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-blue-700">Customer Registration &amp; Intake</p>
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
          Pharmaceutical Product Enquiry Form
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Submit your organization details and product requirements below. Our team reviews every
          registered enquiry for availability and fulfillment timelines.
        </p>
      </div>

      {submittedEnquiryId && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">Enquiry Submitted</p>
              <p className="text-xs text-emerald-800 mt-0.5">
                Enquiry ID:{' '}
                <span className="font-mono font-semibold tabular-nums">{submittedEnquiryId}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedEnquiryId(null)}
            aria-label="Dismiss confirmation message"
            className="p-1.5 text-emerald-700 hover:text-emerald-900 rounded-md hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex items-center gap-3 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200"
      >
        {/* Section A: Customer Information */}
        <section className="p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              A. Customer Information
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Organization and primary procurement contact details
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label
                htmlFor="organizationName"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Hospital / Company Name <span className="text-red-600">*</span>
              </label>
              <input
                id="organizationName"
                type="text"
                required
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                placeholder="Enter hospital or company name"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {errors.organizationName && (
                <p className="mt-1 text-xs text-red-600">{errors.organizationName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contactPersonName"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Contact Person Name <span className="text-red-600">*</span>
              </label>
              <input
                id="contactPersonName"
                type="text"
                required
                value={form.contactPersonName}
                onChange={(e) => setForm({ ...form, contactPersonName: e.target.value })}
                placeholder="Enter contact person full name"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {errors.contactPersonName && (
                <p className="mt-1 text-xs text-red-600">{errors.contactPersonName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="organizationType"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Organization Type <span className="text-red-600">*</span>
              </label>
              <select
                id="organizationType"
                value={form.organizationType}
                onChange={(e) =>
                  setForm({ ...form, organizationType: e.target.value as OrganizationType })
                }
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Hospital">Hospital</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Distributor">Distributor</option>
              </select>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-800 mb-1.5">
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="procurement@hospital.org"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-800 mb-1.5">
                Phone Number <span className="text-red-600">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>
          </div>
        </section>

        {/* Section B: Product Requirements */}
        <section className="p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              B. Product Requirements
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Specify therapeutic, diagnostic, or clinical supply volume and timeline
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label
                htmlFor="productName"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Product Name <span className="text-red-600">*</span>
              </label>
              <select
                id="productName"
                required
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="">Select a product...</option>
                {COMMON_PHARMA_PRODUCTS.map((product) => (
                  <option key={product} value={product}>
                    {product}
                  </option>
                ))}
              </select>
              {errors.productName && (
                <p className="mt-1 text-xs text-red-600">{errors.productName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="requiredQuantity"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Required Quantity (Units)
              </label>
              <input
                id="requiredQuantity"
                type="number"
                min={1}
                value={form.requiredQuantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    requiredQuantity: Math.max(0, parseInt(e.target.value || '0', 10)),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {errors.requiredQuantity && (
                <p className="mt-1 text-xs text-red-600">{errors.requiredQuantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="urgency" className="block text-sm font-medium text-slate-800 mb-1.5">
                When do you need the product?
              </label>
              <select
                id="urgency"
                value={form.urgency}
                onChange={(e) => setForm({ ...form, urgency: e.target.value as UrgencyLevel })}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Immediately">Immediately</option>
                <option value="Within a week">Within a week</option>
                <option value="Within a month">Within a month</option>
                <option value="Later">Later</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="estimatedBudget"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Estimated Budget <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                id="estimatedBudget"
                type="text"
                value={form.estimatedBudget ?? ''}
                onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
                placeholder="e.g., $45,000"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Section C: Customer Interest */}
        <section className="p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              C. Customer Interest
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Procurement stage and regulatory or cold-chain specifications
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <span className="block text-sm font-medium text-slate-800 mb-2.5">
                What is your current requirement?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  ['Ready to purchase', 'Comparing products', 'Just enquiring'] as PurchaseReadiness[]
                ).map((option) => {
                  const selected = form.purchaseReadiness === option;
                  return (
                    <label
                      key={option}
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="purchaseReadiness"
                        value={option}
                        checked={selected}
                        onChange={() => setForm({ ...form, purchaseReadiness: option })}
                        className="accent-blue-700"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="additionalRequirements"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Additional Requirements
              </label>
              <textarea
                id="additionalRequirements"
                rows={3}
                value={form.additionalRequirements ?? ''}
                onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                placeholder="Include cold-chain tolerances, COA/GMP certification needs, or multi-site delivery notes..."
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Privacy Notice & Submit */}
        <section className="p-6 sm:p-8 bg-slate-50/70 rounded-b-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-2.5 text-xs text-slate-600 max-w-xl">
            <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Privacy Notice:</strong> Submitted contact and procurement details are used
              solely for lead qualification and sales routing within the protected company workspace.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {submitting ? 'Submitting...' : 'Submit Enquiry'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      </form>
    </div>
  );
}
