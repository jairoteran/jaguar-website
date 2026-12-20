import type { NextConfig } from "next";

const config: NextConfig = {
  output: "standalone",
  images: { formats: ["image/avif", "image/webp"] },
  outputFileTracingIncludes: { "/*": ["./node_modules/.prisma/client/**/*"] },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          // This baseline protects framing, forms and plugins. A nonce-based
          // script policy needs to be reviewed with the future booking provider.
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${/^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID || "") ? " https://www.googletagmanager.com" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'${/^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID || "") ? " https://*.google-analytics.com https://www.googletagmanager.com" : ""}; media-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src https://maps.google.com https://www.google.com`,
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};
export default config;
