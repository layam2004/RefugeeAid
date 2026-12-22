import User from '../models/User';

// ── Demo/test accounts — for testing SOS across multiple roles at once ─────
// Idempotent: only creates an account if that exact email doesn't exist yet.
// Passwords are simple on purpose since these are clearly-labelled demo
// accounts for local/dev testing, not production credentials.
const DEMO_ACCOUNTS: Array<{ name: string; email: string; password: string; role: 'user' | 'ngo' | 'ngo_volunteer' | 'admin'; organization?: string }> = [
  { name: 'Demo Refugee',       email: 'demo.user@refugeeaid.test',      password: 'Demo@1234', role: 'user' },
  { name: 'Demo NGO',           email: 'demo.ngo@refugeeaid.test',       password: 'Demo@1234', role: 'ngo', organization: 'Demo NGO Org' },
  { name: 'Demo NGO Volunteer', email: 'demo.volunteer@refugeeaid.test', password: 'Demo@1234', role: 'ngo_volunteer', organization: 'Demo NGO Org' },
  { name: 'Demo Admin',         email: 'demo.admin@refugeeaid.test',     password: 'Demo@1234', role: 'admin' },
];

export const seedDemoAccounts = async (): Promise<void> => {
  for (const acc of DEMO_ACCOUNTS) {
    const existing = await User.findOne({ email: acc.email });
    if (!existing) {
      await User.create({
        name: acc.name,
        email: acc.email,
        password: acc.password, // hashed automatically by the User model's pre-save hook
        role: acc.role,
        organization: acc.organization,
        loginCount: 0,
      });
      console.log(`[Seed] Created demo account: ${acc.email} (${acc.role})`);
    }
  }
};
