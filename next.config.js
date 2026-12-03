/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION=1` to skip env validation. This is especially
 * useful for Docker / Dokploy Nixpacks builds where runtime secrets are injected at container start.
 */
await import('./src/env.js')

/** @type {Array<{ protocol: 'http' | 'https'; hostname: string; port: string; pathname: string }>} */
const remotePatterns = [
  {
    protocol: 'https',
    hostname: 'placehold.co',
    port: '',
    pathname: '**',
  },
  {
    protocol: 'https',
    hostname: 'i.imgur.com',
    port: '',
    pathname: '**',
  },
  {
    protocol: 'https',
    hostname: 'lh3.googleusercontent.com',
    port: '',
    pathname: '**',
  },
  {
    protocol: 'https',
    hostname: '**.supabase.co',
    port: '',
    pathname: '/storage/v1/object/public/**',
  },
]

// Dynamically allow self-hosted Supabase domains (e.g. Dokploy Supabase)
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  try {
    const parsed = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
    const protocol = parsed.protocol === 'http:' ? 'http' : 'https'
    remotePatterns.push({
      protocol,
      hostname: parsed.hostname,
      port: parsed.port || '',
      pathname: '**',
    })
  } catch {
    // ignore invalid URL during build
  }
}

/** @type {import("next").NextConfig} */
const config = {
  reactStrictMode: true,
  images: {
    dangerouslyAllowSVG: true,
    unoptimized: true,
    remotePatterns,
  },
}

export default config
