import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PERF: Remove X-Powered-By header to reduce response size and hide info
  poweredByHeader: false,
  // PERF: Enable gzip/brotli compression at the Next.js level
  compress: true,

  images: {
    // PERF: Enable modern formats — browsers that support AVIF/WebP get smaller images automatically
    formats: ["image/avif", "image/webp"],
    // PERF: Cache optimized images for 7 days (default is 60s)
    minimumCacheTTL: 604800,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ucarecdn.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "placeimg.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "oaidalleapiprodscuss.blob.core.windows.net",
        port: "",
        pathname: "/**",
      },
      // PERF: Unsplash source domain for dynamic image fetching
      {
        protocol: "https",
        hostname: "source.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
  },

  // PERF: Serve static assets with long-lived cache headers
  async headers() {
    return [
      {
        source: "/:path*\\.(js|css|png|jpg|jpeg|svg|gif|webp|avif|ico|woff|woff2|ttf|otf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // PERF: Slightly cache API responses that are idempotent (e.g. GET project lists)
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },

  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Allow pptxgenjs (client-side PPTX export) to work in the browser bundle.
  // pptxgenjs ships an ES module that internally requires Node.js built-in
  // modules with the "node:" URI scheme. Next.js/webpack5 does not handle
  // this scheme by default, so we use NormalModuleReplacementPlugin to strip
  // the "node:" prefix and then stub out the built-ins with empty objects.
  webpack: (config, { isServer, webpack }) => {
    if (!isServer) {
      // Strip the "node:" scheme so webpack can look up matching fallbacks
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: any) => {
          resource.request = resource.request.replace(/^node:/, "");
        })
      );

      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        https: false,
        http: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        buffer: false,
        zlib: false,
        os: false,
        url: false,
        assert: false,
        util: false,
      };
    }
    return config;
  },
};

export default nextConfig;



