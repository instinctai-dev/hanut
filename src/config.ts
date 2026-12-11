/**
 * Runtime switches for the demo build.
 * Payments stay in demo mode until a real provider is connected with the
 * account owner's keys; nothing here charges anyone.
 */
export const config = {
  brand: { nameAr: 'حانوت', nameEn: 'Hanut' },
  currency: 'EGP',
  payments: {
    provider: 'demo' as 'demo' | 'paymob' | 'stripe',
    live: false,
    methods: ['card', 'wallet', 'cod'] as const,
  },
  supabase: {
    // Set these to point the app at a project once the schema is applied.
    url: import.meta.env.VITE_SUPABASE_URL ?? '',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  },
  commission: { min: 8, max: 15, default: 12 },
}
