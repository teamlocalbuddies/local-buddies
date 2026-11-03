// Admin account created by the seed. The weak default password is fine for local development
// and this school project. To use a different one (e.g. on production), set SEED_ADMIN_EMAIL /
// SEED_ADMIN_PASSWORD before running the seed. See .env.example.
export const ADMIN_USER = {
  name: 'Admin',
  email: process.env.SEED_ADMIN_EMAIL || 'admin@localbuddies.online',
  password: process.env.SEED_ADMIN_PASSWORD || 'admin'
}
