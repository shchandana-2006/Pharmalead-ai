import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_STORE_PATH = path.join(DATA_DIR, 'company-auth.json');
const WORKSPACE_STORE_PATH = path.join(DATA_DIR, 'leads-store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_COOKIE_NAME = 'pharmalead_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const BCRYPT_ROUNDS = 12;

// Precomputed dummy hash for constant-time login comparison when email mismatches
const DUMMY_BCRYPT_HASH = bcrypt.hashSync('pharmalead-timing-guard-placeholder', BCRYPT_ROUNDS);

type OrganizationType = 'Hospital' | 'Pharmacy' | 'Laboratory' | 'Distributor';
type UrgencyLevel = 'Immediately' | 'Within a week' | 'Within a month' | 'Later';
type PurchaseReadiness = 'Ready to purchase' | 'Comparing products' | 'Just enquiring';
type OpportunityStatus =
  | 'New Enquiry'
  | 'Contacted'
  | 'Follow-up Required'
  | 'Interested'
  | 'Converted'
  | 'Not Interested';
type AssignmentStrategy = 'specialty-match' | 'balanced-workload' | 'priority-seniority';

interface FollowUpNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  statusAtTime: OpportunityStatus;
}

interface LeadRecord {
  id: string;
  organizationName: string;
  contactPersonName: string;
  email: string;
  phone: string;
  organizationType: OrganizationType;
  productName: string;
  requiredQuantity: number;
  urgency: UrgencyLevel;
  estimatedBudget?: string;
  purchaseReadiness: PurchaseReadiness;
  additionalRequirements?: string;
  submittedAt: string;
  previousEnquiryCount: number;
  assignedRepId: string | null;
  assignmentStatus: 'Unassigned' | 'Assigned' | 'Reassigned';
  assignmentReason?: string;
  opportunityStatus: OpportunityStatus;
  followUpNotes: FollowUpNote[];
}

interface QualificationRulesConfig {
  weights: {
    urgency: number;
    readiness: number;
    interest: number;
    history: number;
  };
  thresholds: {
    highPriorityMin: number;
    mediumPriorityMin: number;
  };
}

interface AssignmentRulesConfig {
  strategy: AssignmentStrategy;
  autoAssignUrgentToSenior: boolean;
}

interface WorkspaceStore {
  leads: LeadRecord[];
  qualRules: QualificationRulesConfig;
  assignRules: AssignmentRulesConfig;
}

interface StoredCompanyAuth {
  email: string;
  passwordHash: string;
  updatedAt: string;
}

interface SessionRecord {
  sessionId: string;
  companyEmail: string;
  expiresAt: number;
}

const DEFAULT_QUAL_RULES: QualificationRulesConfig = {
  weights: {
    urgency: 50,
    readiness: 25,
    interest: 15,
    history: 10,
  },
  thresholds: {
    highPriorityMin: 75,
    mediumPriorityMin: 40,
  },
};

const DEFAULT_ASSIGN_RULES: AssignmentRulesConfig = {
  strategy: 'specialty-match',
  autoAssignUrgentToSenior: true,
};

const SAMPLE_SALES_REPS = [
  {
    id: 'REP-01',
    name: 'Dr. Ananya Rao',
    title: 'Senior Hospital Biologics Specialist',
    specialtyOrgs: ['Hospital'],
    specialtyCategories: ['Vitamin', 'Calcium', 'Iron', 'Autoclave', 'Hemoglobin', 'Blood Cell', 'Hematology'],
    territory: 'Metro Health Networks',
    maxCapacity: 8,
    seniorityRank: 4,
    conversionRatePercent: 42,
  },
  {
    id: 'REP-02',
    name: 'Marcus Vance',
    title: 'Enterprise Distribution Account Lead',
    specialtyOrgs: ['Distributor', 'Pharmacy'],
    specialtyCategories: ['Vitamin', 'Calcium', 'Iron', 'ORS', 'Antacid', 'Cough'],
    territory: 'National Wholesale & Chains',
    maxCapacity: 10,
    seniorityRank: 4,
    conversionRatePercent: 38,
  },
  {
    id: 'REP-03',
    name: 'Priya Nair',
    title: 'Clinical Diagnostics & Lab Specialist',
    specialtyOrgs: ['Laboratory'],
    specialtyCategories: [
      'Microscope',
      'Centrifuge',
      'Weighing',
      'Oven',
      'pH Meter',
      'Micropipette',
      'Test Tubes',
      'Beakers',
      'Measuring Cylinder',
      'Incubator',
      'Water Bath',
      'Spectrophotometer',
      'Hemoglobin',
      'Blood Cell',
      'Hematology',
    ],
    territory: 'Reference & Pathology Labs',
    maxCapacity: 7,
    seniorityRank: 3,
    conversionRatePercent: 45,
  },
  {
    id: 'REP-04',
    name: 'David Morales',
    title: 'Regional Pharmacy & Clinic Manager',
    specialtyOrgs: ['Pharmacy', 'Hospital'],
    specialtyCategories: ['Vitamin', 'Calcium', 'Iron', 'ORS', 'Antacid', 'Cough', 'Weighing'],
    territory: 'Regional Retail & Clinics',
    maxCapacity: 9,
    seniorityRank: 2,
    conversionRatePercent: 31,
  },
  {
    id: 'REP-05',
    name: 'Elena Lindqvist',
    title: 'Cold-Chain & Oncology Operations Lead',
    specialtyOrgs: ['Hospital', 'Distributor', 'Laboratory'],
    specialtyCategories: ['Autoclave', 'Centrifuge', 'Spectrophotometer', 'Incubator', 'Water Bath', 'Microscope'],
    territory: 'Specialty Care Centers',
    maxCapacity: 6,
    seniorityRank: 3,
    conversionRatePercent: 47,
  },
];

const VALID_PRODUCTS = new Set<string>([
  'Vitamin D3 Tablets',
  'Calcium Tablets',
  'Iron Tablets',
  'ORS Sachets',
  'Antacid Tablets',
  'Cough Syrup',
  'Microscope',
  'Centrifuge Machine',
  'Digital Weighing Balance',
  'Hot Air Oven',
  'Autoclave',
  'pH Meter',
  'Micropipette',
  'Test Tubes',
  'Beakers',
  'Measuring Cylinder',
  'Laboratory Incubator',
  'Water Bath',
  'Spectrophotometer',
  'Hemoglobin Analyzer',
  'Blood Cell Counter (Hematology Analyzer)',
]);
const VALID_ORG_TYPES = new Set<OrganizationType>(['Hospital', 'Pharmacy', 'Laboratory', 'Distributor']);
const VALID_URGENCIES = new Set<UrgencyLevel>(['Immediately', 'Within a week', 'Within a month', 'Later']);
const VALID_READINESS = new Set<PurchaseReadiness>([
  'Ready to purchase',
  'Comparing products',
  'Just enquiring',
]);
const VALID_OPPORTUNITY_STATUSES = new Set<OpportunityStatus>([
  'New Enquiry',
  'Contacted',
  'Follow-up Required',
  'Interested',
  'Converted',
  'Not Interested',
]);
const VALID_STRATEGIES = new Set<AssignmentStrategy>([
  'specialty-match',
  'balanced-workload',
  'priority-seniority',
]);

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Hash any env-provided plaintext password once at boot so comparisons always run via bcrypt
const ENV_EMAIL = process.env.COMPANY_LOGIN_EMAIL?.trim().toLowerCase() ?? '';
const ENV_HASH_RAW = process.env.COMPANY_LOGIN_PASSWORD_HASH?.trim() ?? '';
const ENV_PASS_RAW = process.env.COMPANY_LOGIN_PASSWORD?.trim() ?? '';
const ENV_PASSWORD_HASH =
  ENV_HASH_RAW.length > 0
    ? ENV_HASH_RAW
    : ENV_PASS_RAW.length > 0
    ? bcrypt.hashSync(ENV_PASS_RAW, BCRYPT_ROUNDS)
    : '';

function readStoredCompanyAuth(): StoredCompanyAuth | null {
  try {
    if (!fs.existsSync(AUTH_STORE_PATH)) return null;
    const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCompanyAuth>;
    if (typeof parsed.email === 'string' && typeof parsed.passwordHash === 'string') {
      return {
        email: parsed.email.trim().toLowerCase(),
        passwordHash: parsed.passwordHash,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getActiveCredential(): {
  source: 'env' | 'store' | 'unconfigured';
  email: string;
  passwordHash: string;
} {
  if (ENV_EMAIL && ENV_PASSWORD_HASH) {
    return {
      source: 'env',
      email: ENV_EMAIL,
      passwordHash: ENV_PASSWORD_HASH,
    };
  }
  const stored = readStoredCompanyAuth();
  if (stored) {
    return {
      source: 'store',
      email: stored.email,
      passwordHash: stored.passwordHash,
    };
  }
  return {
    source: 'unconfigured',
    email: '',
    passwordHash: '',
  };
}

function normalizeQualRules(raw: unknown): QualificationRulesConfig {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<QualificationRulesConfig>;
  const w = (obj.weights && typeof obj.weights === 'object' ? obj.weights : {}) as Record<
    string,
    unknown
  >;
  const t = (obj.thresholds && typeof obj.thresholds === 'object' ? obj.thresholds : {}) as Record<
    string,
    unknown
  >;
  // If old 5-factor config was persisted (e.g. had quantity weight), reset to urgency-first defaults
  if ('quantity' in w || 'organizationScale' in w) {
    return DEFAULT_QUAL_RULES;
  }
  return {
    weights: {
      urgency: Math.max(30, Math.min(70, Number(w.urgency ?? DEFAULT_QUAL_RULES.weights.urgency))),
      readiness: Math.max(
        5,
        Math.min(40, Number(w.readiness ?? DEFAULT_QUAL_RULES.weights.readiness))
      ),
      interest: Math.max(5, Math.min(30, Number(w.interest ?? DEFAULT_QUAL_RULES.weights.interest))),
      history: Math.max(0, Math.min(25, Number(w.history ?? DEFAULT_QUAL_RULES.weights.history))),
    },
    thresholds: {
      highPriorityMin: Math.max(
        55,
        Math.min(95, Number(t.highPriorityMin ?? DEFAULT_QUAL_RULES.thresholds.highPriorityMin))
      ),
      mediumPriorityMin: Math.max(
        20,
        Math.min(70, Number(t.mediumPriorityMin ?? DEFAULT_QUAL_RULES.thresholds.mediumPriorityMin))
      ),
    },
  };
}

function readWorkspaceStore(): WorkspaceStore {
  ensureDataDir();
  try {
    if (fs.existsSync(WORKSPACE_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(WORKSPACE_STORE_PATH, 'utf8')) as Partial<WorkspaceStore>;
      return {
        leads: Array.isArray(parsed.leads) ? parsed.leads : [],
        qualRules: normalizeQualRules(parsed.qualRules),
        assignRules: parsed.assignRules ?? DEFAULT_ASSIGN_RULES,
      };
    }
  } catch {
    // Fall back to empty default workspace
  }
  const initial: WorkspaceStore = {
    leads: [],
    qualRules: DEFAULT_QUAL_RULES,
    assignRules: DEFAULT_ASSIGN_RULES,
  };
  fs.writeFileSync(WORKSPACE_STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function writeWorkspaceStore(store: WorkspaceStore): void {
  ensureDataDir();
  fs.writeFileSync(WORKSPACE_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

// Active server-side session registry (allows instant revocation on logout across devices)
const activeSessions = new Map<string, SessionRecord>();

function signSessionId(sessionId: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(sessionId).digest('hex');
  return `${sessionId}.${sig}`;
}

function verifySignedToken(token: string): SessionRecord | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [sessionId, providedSig] = parts;
  if (!sessionId || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(sessionId).digest('hex');
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  const session = activeSessions.get(sessionId);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(sessionId);
    return null;
  }
  return session;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const xfProto = req.headers['x-forwarded-proto'];
  if (typeof xfProto === 'string') {
    return xfProto.split(',')[0].trim() === 'https';
  }
  return req.secure;
}

function setSessionCookie(req: Request, res: Response, signedToken: string): void {
  if (!isHttpsRequest(req)) return;
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(
      signedToken
    )}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(req: Request, res: Response): void {
  if (!isHttpsRequest(req)) return;
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractRequestAuth(req: Request): {
  session: SessionRecord | null;
  viaCookie: boolean;
  rawToken: string | null;
} {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const session = verifySignedToken(token);
    if (session) {
      return { session, viaCookie: false, rawToken: token };
    }
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) {
    const session = verifySignedToken(cookieToken);
    if (session) {
      return { session, viaCookie: true, rawToken: cookieToken };
    }
  }
  return { session: null, viaCookie: false, rawToken: null };
}

function isSameOriginForCookieMutation(req: Request): boolean {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.host === host;
    } catch {
      return false;
    }
  }
  return req.headers['x-requested-with'] === 'XMLHttpRequest';
}

interface AuthenticatedRequest extends Request {
  companySession?: SessionRecord;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const { session, viaCookie } = extractRequestAuth(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please log in with your company account.' });
    return;
  }
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  if (viaCookie && isMutation && !isSameOriginForCookieMutation(req)) {
    res.status(403).json({ error: 'Cross-origin cookie request rejected.' });
    return;
  }
  req.companySession = session;
  next();
}

// Sliding-window login rate limiter (max 5 failed attempts per 15 minutes per IP)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const loginFailuresByIp = new Map<string, number[]>();

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkLoginRateLimit(ip: string): { limited: boolean; retryAfterSeconds: number; remaining: number } {
  const now = Date.now();
  const recent = (loginFailuresByIp.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length > 0) {
    loginFailuresByIp.set(ip, recent);
  } else {
    loginFailuresByIp.delete(ip);
  }
  if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return { limited: true, retryAfterSeconds, remaining: 0 };
  }
  return {
    limited: false,
    retryAfterSeconds: 0,
    remaining: RATE_LIMIT_MAX_ATTEMPTS - recent.length,
  };
}

function recordLoginFailure(ip: string): { remaining: number } {
  const now = Date.now();
  const recent = (loginFailuresByIp.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  loginFailuresByIp.set(ip, recent);
  return { remaining: Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - recent.length) };
}

function clearLoginFailures(ip: string): void {
  loginFailuresByIp.delete(ip);
}

function createSessionForCompany(req: Request, res: Response, companyEmail: string): {
  token: string;
  expiresAt: number;
} {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(sessionId, { sessionId, companyEmail, expiresAt });
  const token = signSessionId(sessionId);
  setSessionCookie(req, res, token);
  return { token, expiresAt };
}

function isValidEmail(val: unknown): val is string {
  return typeof val === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function generateEnquiryId(existingLeads: LeadRecord[]): string {
  const maxNum = existingLeads.reduce((max, item) => {
    const match = item.id.match(/ENQ-\d{4}-(\d+)/);
    const num = match ? parseInt(match[1], 10) : 1000;
    return Math.max(max, num);
  }, 1000);
  return `ENQ-2026-${maxNum + 1}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // ---------------------------------------------------------------------------
  // Authentication Routes
  // ---------------------------------------------------------------------------

  app.get('/api/auth/status', (req, res) => {
    const credential = getActiveCredential();
    const { session } = extractRequestAuth(req);
    if (session) {
      res.json({
        authenticated: true,
        setupRequired: false,
        authSource: credential.source,
        companyEmail: session.companyEmail,
        expiresAt: session.expiresAt,
      });
      return;
    }
    res.json({
      authenticated: false,
      setupRequired: credential.source === 'unconfigured',
      authSource: credential.source,
    });
  });

  app.post('/api/auth/setup', async (req, res) => {
    const credential = getActiveCredential();
    if (credential.source !== 'unconfigured') {
      res.status(403).json({
        error: 'Shared company credentials are already configured.',
      });
      return;
    }

    const { email, password } = req.body ?? {};
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Enter a valid company email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Company password must be at least 8 characters long.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const payload: StoredCompanyAuth = {
      email: normalizedEmail,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };

    ensureDataDir();
    try {
      fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(payload, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({ error: 'Company credentials have already been initialized.' });
      return;
    }

    const { token, expiresAt } = createSessionForCompany(req, res, normalizedEmail);
    res.status(201).json({
      token,
      companyEmail: normalizedEmail,
      expiresAt,
      authSource: 'store',
    });
  });

  app.post('/api/auth/login', async (req, res) => {
    const ip = getClientIp(req);
    const rateCheck = checkLoginRateLimit(ip);
    if (rateCheck.limited) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
      res.status(429).json({
        error: `Too many failed login attempts. Please try again in ${Math.ceil(
          rateCheck.retryAfterSeconds / 60
        )} minute(s).`,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
      return;
    }

    const credential = getActiveCredential();
    if (credential.source === 'unconfigured') {
      res.status(409).json({
        error: 'Shared company credentials have not been initialized yet.',
        setupRequired: true,
      });
      return;
    }

    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      res.status(400).json({ error: 'Company Email ID and Company Password are required.' });
      return;
    }

    const enteredEmail = email.trim().toLowerCase();
    const emailMatches =
      enteredEmail.length === credential.email.length &&
      crypto.timingSafeEqual(
        Buffer.from(enteredEmail, 'utf8'),
        Buffer.from(credential.email, 'utf8')
      );

    // Always evaluate bcrypt compare to keep response timing uniform
    const hashToCompare = emailMatches ? credential.passwordHash : DUMMY_BCRYPT_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCompare);

    if (!emailMatches || !passwordMatches) {
      const { remaining } = recordLoginFailure(ip);
      res.status(401).json({
        error:
          remaining > 0
            ? `Invalid company email ID or password. ${remaining} attempt(s) remaining before temporary lockout.`
            : 'Invalid company email ID or password. Login temporarily rate-limited.',
      });
      return;
    }

    clearLoginFailures(ip);
    const { token, expiresAt } = createSessionForCompany(req, res, credential.email);
    res.json({
      token,
      companyEmail: credential.email,
      expiresAt,
      authSource: credential.source,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const { session } = extractRequestAuth(req);
    if (session) {
      activeSessions.delete(session.sessionId);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/forgot-password-info', (_req, res) => {
    const credential = getActiveCredential();
    res.json({
      authSource: credential.source,
      canRotateInApp: credential.source === 'store',
    });
  });

  app.post('/api/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
    const credential = getActiveCredential();
    if (credential.source === 'env') {
      res.status(400).json({
        error:
          'Shared credentials are managed via server environment secrets (COMPANY_LOGIN_EMAIL and COMPANY_LOGIN_PASSWORD). Update them in Settings → Secrets.',
      });
      return;
    }
    if (credential.source !== 'store') {
      res.status(409).json({ error: 'Company credentials are not initialized.' });
      return;
    }

    const { currentPassword, newPassword } = req.body ?? {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      res.status(400).json({ error: 'Current password and new password are required.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const validCurrent = await bcrypt.compare(currentPassword, credential.passwordHash);
    if (!validCurrent) {
      res.status(401).json({ error: 'Current company password is incorrect.' });
      return;
    }

    const nextHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const updatedAuth: StoredCompanyAuth = {
      email: credential.email,
      passwordHash: nextHash,
      updatedAt: new Date().toISOString(),
    };
    ensureDataDir();
    fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(updatedAuth, null, 2), 'utf8');

    res.json({ ok: true, message: 'Shared company password updated securely.' });
  });

  // ---------------------------------------------------------------------------
  // Protected PharmaLead AI Workspace & Lead APIs
  // ---------------------------------------------------------------------------

  app.get('/api/workspace', requireAuth, (_req, res) => {
    const store = readWorkspaceStore();
    res.json({
      leads: store.leads,
      reps: SAMPLE_SALES_REPS,
      qualRules: store.qualRules,
      assignRules: store.assignRules,
    });
  });

  app.post('/api/enquiries', requireAuth, (req, res) => {
    const body = req.body ?? {};
    const organizationName = typeof body.organizationName === 'string' ? body.organizationName.trim() : '';
    const contactPersonName =
      typeof body.contactPersonName === 'string' ? body.contactPersonName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
    const organizationType = body.organizationType as OrganizationType;
    const urgency = body.urgency as UrgencyLevel;
    const purchaseReadiness = body.purchaseReadiness as PurchaseReadiness;
    const requiredQuantity = Number(body.requiredQuantity);
    const estimatedBudget =
      typeof body.estimatedBudget === 'string' ? body.estimatedBudget.trim() : '';
    const additionalRequirements =
      typeof body.additionalRequirements === 'string' ? body.additionalRequirements.trim() : '';

    if (
      !organizationName ||
      !contactPersonName ||
      !isValidEmail(email) ||
      phone.replace(/\D/g, '').length < 7 ||
      !productName ||
      !VALID_PRODUCTS.has(productName) ||
      !VALID_ORG_TYPES.has(organizationType) ||
      !VALID_URGENCIES.has(urgency) ||
      !VALID_READINESS.has(purchaseReadiness) ||
      !Number.isFinite(requiredQuantity) ||
      requiredQuantity < 1
    ) {
      res.status(400).json({ error: 'Invalid or incomplete customer enquiry fields.' });
      return;
    }

    const store = readWorkspaceStore();
    const orgLower = organizationName.toLowerCase();
    const emailLower = email.toLowerCase();
    const priorMatches = store.leads.filter(
      (item) =>
        item.organizationName.trim().toLowerCase() === orgLower ||
        item.email.trim().toLowerCase() === emailLower
    ).length;

    const newLead: LeadRecord = {
      id: generateEnquiryId(store.leads),
      organizationName,
      contactPersonName,
      email,
      phone,
      organizationType,
      productName,
      requiredQuantity: Math.round(requiredQuantity),
      urgency,
      estimatedBudget,
      purchaseReadiness,
      additionalRequirements,
      submittedAt: new Date().toISOString(),
      previousEnquiryCount: priorMatches,
      assignedRepId: null,
      assignmentStatus: 'Unassigned',
      opportunityStatus: 'New Enquiry',
      followUpNotes: [],
    };

    store.leads = [newLead, ...store.leads];
    writeWorkspaceStore(store);

    res.status(201).json({ lead: newLead, leads: store.leads });
  });

  app.patch('/api/leads/:id/assign', requireAuth, (req, res) => {
    const leadId = req.params.id;
    const { repId, reason } = req.body ?? {};
    const validRep = SAMPLE_SALES_REPS.some((r) => r.id === repId);
    if (!validRep) {
      res.status(400).json({ error: 'Invalid sales representative ID.' });
      return;
    }

    const store = readWorkspaceStore();
    let found = false;
    store.leads = store.leads.map((lead) => {
      if (lead.id !== leadId) return lead;
      found = true;
      const wasPreviouslyAssigned = lead.assignedRepId !== null && lead.assignedRepId !== repId;
      return {
        ...lead,
        assignedRepId: repId,
        assignmentStatus: wasPreviouslyAssigned ? 'Reassigned' : 'Assigned',
        assignmentReason:
          typeof reason === 'string' && reason.trim()
            ? reason.trim()
            : lead.assignmentReason ?? 'Manual assignment by sales coordinator',
      };
    });

    if (!found) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }

    writeWorkspaceStore(store);
    res.json({ leads: store.leads });
  });

  app.post('/api/leads/auto-assign', requireAuth, (req, res) => {
    const { assignments } = req.body ?? {};
    if (!Array.isArray(assignments)) {
      res.status(400).json({ error: 'Assignments array is required.' });
      return;
    }

    const validRepIds = new Set(SAMPLE_SALES_REPS.map((r) => r.id));
    const assignMap = new Map<string, { repId: string; reason: string }>();
    for (const item of assignments) {
      if (
        item &&
        typeof item.leadId === 'string' &&
        typeof item.repId === 'string' &&
        validRepIds.has(item.repId)
      ) {
        assignMap.set(item.leadId, {
          repId: item.repId,
          reason: typeof item.reason === 'string' ? item.reason : 'Auto-assigned by routing engine',
        });
      }
    }

    const store = readWorkspaceStore();
    store.leads = store.leads.map((lead) => {
      const target = assignMap.get(lead.id);
      if (!target) return lead;
      return {
        ...lead,
        assignedRepId: target.repId,
        assignmentStatus: 'Assigned',
        assignmentReason: target.reason,
      };
    });

    writeWorkspaceStore(store);
    res.json({ leads: store.leads });
  });

  app.patch('/api/leads/:id/opportunity', requireAuth, (req, res) => {
    const leadId = req.params.id;
    const { status } = req.body ?? {};
    if (!VALID_OPPORTUNITY_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid opportunity status.' });
      return;
    }

    const store = readWorkspaceStore();
    let found = false;
    store.leads = store.leads.map((lead) => {
      if (lead.id !== leadId) return lead;
      found = true;
      return { ...lead, opportunityStatus: status };
    });

    if (!found) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }

    writeWorkspaceStore(store);
    res.json({ leads: store.leads });
  });

  app.post('/api/leads/:id/notes', requireAuth, (req, res) => {
    const leadId = req.params.id;
    const { author, content } = req.body ?? {};
    if (typeof content !== 'string' || !content.trim()) {
      res.status(400).json({ error: 'Follow-up note content is required.' });
      return;
    }

    const store = readWorkspaceStore();
    let found = false;
    store.leads = store.leads.map((lead) => {
      if (lead.id !== leadId) return lead;
      found = true;
      const note: FollowUpNote = {
        id: `NOTE-${Date.now()}`,
        author: typeof author === 'string' && author.trim() ? author.trim() : 'Sales Representative',
        content: content.trim(),
        createdAt: new Date().toISOString(),
        statusAtTime: lead.opportunityStatus,
      };
      return {
        ...lead,
        followUpNotes: [note, ...lead.followUpNotes],
      };
    });

    if (!found) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }

    writeWorkspaceStore(store);
    res.json({ leads: store.leads });
  });

  app.put('/api/rules/qualification', requireAuth, (req, res) => {
    const nextRules = normalizeQualRules(req.body ?? {});
    const store = readWorkspaceStore();
    store.qualRules = nextRules;
    writeWorkspaceStore(store);
    res.json({ qualRules: store.qualRules });
  });

  app.put('/api/rules/assignment', requireAuth, (req, res) => {
    const body = req.body ?? {};
    const strategy = VALID_STRATEGIES.has(body.strategy) ? body.strategy : 'specialty-match';
    const nextRules: AssignmentRulesConfig = {
      strategy,
      autoAssignUrgentToSenior: Boolean(body.autoAssignUrgentToSenior),
    };

    const store = readWorkspaceStore();
    store.assignRules = nextRules;
    writeWorkspaceStore(store);
    res.json({ assignRules: store.assignRules });
  });

  app.post('/api/workspace/reset', requireAuth, (_req, res) => {
    const store: WorkspaceStore = {
      leads: [],
      qualRules: DEFAULT_QUAL_RULES,
      assignRules: DEFAULT_ASSIGN_RULES,
    };
    writeWorkspaceStore(store);
    res.json({
      leads: store.leads,
      qualRules: store.qualRules,
      assignRules: store.assignRules,
    });
  });

  // Catch unknown /api/* routes cleanly before SPA fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---------------------------------------------------------------------------
  // Frontend Mounting (Vite Dev Middleware vs Production Static)
  // ---------------------------------------------------------------------------
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PharmaLead AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PharmaLead AI server:', err);
  process.exit(1);
});
