/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  // Disable CSP for development (Next.js webpack uses eval in dev mode)
  // This is safe in development and required for Next.js hot reload
  async headers() {
    // Only apply CSP in production, or allow unsafe-eval in development
    if (process.env.NODE_ENV === 'production') {
      return [
        {
          source: '/:path*',
          headers: [
            {
              key: 'Content-Security-Policy',
              value: "script-src 'self' 'unsafe-inline'; object-src 'none';",
            },
          ],
        },
      ];
    }
    // In development, allow unsafe-eval (required by webpack)
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.supabase.co; object-src 'none'; connect-src 'self' https://*.supabase.co wss://*.supabase.co;",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
