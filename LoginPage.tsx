import { FormEvent, useState } from 'react';
import { AlertCircle, Eye, EyeOff, HelpCircle, Lock, ShieldCheck } from 'lucide-react';
import {
  AuthSuccessResponse,
  getForgotPasswordInfo,
  loginCompany,
  setupCompanyCredentials,
} from '../services/authClient';

interface LoginPageProps {
  setupRequired: boolean;
  onAuthenticated: (auth: AuthSuccessResponse) => void;
}

export function LoginPage({ setupRequired, onAuthenticated }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [forgotSource, setForgotSource] = useState<'env' | 'store' | 'unconfigured' | null>(null);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both the company email ID and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginCompany(email.trim(), password);
      onAuthenticated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid company email address.');
      return;
    }
    if (password.length < 8) {
      setError('Shared company password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await setupCompanyCredentials(email.trim(), password);
      onAuthenticated(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to initialize shared company credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleForgot = async () => {
    const next = !showForgotInfo;
    setShowForgotInfo(next);
    if (next && forgotSource === null) {
      try {
        const info = await getForgotPasswordInfo();
        setForgotSource(info.authSource);
      } catch {
        setForgotSource('env');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 sm:px-6 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center gap-2.5">
            <svg
              width="34"
              height="34"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="6" fill="#1D4ED8" />
              <path
                d="M14 6.5V21.5M6.5 14H21.5"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="14" cy="14" r="2.2" fill="#93C5FD" />
            </svg>
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
              PharmaLead AI
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Smart Leads. Faster Decisions. Better Opportunities.
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {setupRequired ? 'Initial Company Access Setup' : 'Authorized Company Access'}
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              {setupRequired ? 'Set Shared Company Credentials' : 'Company Login'}
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              {setupRequired
                ? 'Configure the single shared company email ID and password once. All authorized team members will use these same credentials to access PharmaLead AI.'
                : 'Sign in with the shared company email ID and password to access lead qualification, assignment, and the sales dashboard.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {setupRequired ? (
            <form onSubmit={handleSetupSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="setup-email"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Company Email ID
                </label>
                <input
                  id="setup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="company@example.com"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="setup-password"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Company Password
                </label>
                <div className="relative">
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-3.5 pr-11 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="setup-confirm-password"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Confirm Company Password
                </label>
                <input
                  id="setup-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter company password"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Initializing Access...' : 'Initialize & Enter Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="company-email"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Company Email ID
                </label>
                <input
                  id="company-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter shared company email"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="company-password"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Company Password
                  </label>
                  <button
                    type="button"
                    onClick={handleToggleForgot}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Forgot Password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="company-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter shared company password"
                    className="w-full pl-3.5 pr-11 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {showForgotInfo && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <p className="font-semibold text-slate-900">Shared Credential Recovery</p>
                  {forgotSource === 'env' ? (
                    <p>
                      Company login credentials are managed via server environment secrets (
                      <span className="font-mono">COMPANY_LOGIN_EMAIL</span> and{' '}
                      <span className="font-mono">COMPANY_LOGIN_PASSWORD</span>). Contact your
                      system administrator to update the shared credentials and restart the server.
                    </p>
                  ) : (
                    <p>
                      For security, shared company credentials cannot be reset without
                      authentication. Contact your company administrator to retrieve the shared
                      password, rotate it inside the dashboard once logged in, or override it via
                      server environment secrets.
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Verifying Credentials...' : 'Login'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Protected company portal. Public registration and individual employee sign-up are
              disabled; all team members authenticate with the shared company account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
