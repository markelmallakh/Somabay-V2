import type { NextConfig } from "next";

/**
 * GitHub Pages build (`npm run build:pages`): a static export served under the repo's path, with
 * no image optimizer, no response headers and the form server actions swapped for static stand-ins.
 */
const pages = process.env.GITHUB_PAGES === "true";
const pagesBasePath = process.env.PAGES_BASE_PATH ?? "/Somabay";

const nextConfig: NextConfig = {
  // Static export can't run with Cache Components (PPR); Pages keeps only the "use cache" directive.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  // CV uploads go through the enquiry server action, so it takes bodies up to 6 MB (5 MB files
  // plus the form's overhead) instead of the 1 MB default.
  experimental: {
    ...(pages ? { useCache: true } : {}),
    serverActions: { bodySizeLimit: "6mb" },
  },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_PAGES_BASE_PATH: pages ? pagesBasePath : "" },
  poweredByHeader: false,
  // Pages: only .tsx route files, which leaves out robots.ts, sitemap.ts and manifest.ts (the
  // export can't prerender them with Cache Components, and they mean nothing under a subpath).
  ...(pages
    ? { output: "export", basePath: pagesBasePath, trailingSlash: true, pageExtensions: ["tsx"] }
    : {}),
  // Pages: no optimizer, so a custom loader picks from widths written at build time
  // (scripts/pages-postbuild.mjs) instead of sending every photo at full size.
  images: pages
    ? {
        loader: "custom",
        loaderFile: "./src/lib/pages-image-loader.ts",
        // The same widths the post-build step writes, so every srcset step is a real file and the
        // browser never has to fetch a much larger one than it asked for.
        deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2400],
        imageSizes: [256, 384],
      }
    : {
        formats: ["image/avif", "image/webp"],
        qualities: [60, 75, 85],
        deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560],
      },
  ...(pages
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/:all*(webm|webp|jpg|png|svg)",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
    ...(pages
      ? {
          resolveAlias: {
            "@/lib/actions/enquiry": "./src/lib/actions/static/enquiry.ts",
            "@/lib/actions/newsletter": "./src/lib/actions/static/newsletter.ts",
          },
        }
      : {}),
  },
};

export default nextConfig;
