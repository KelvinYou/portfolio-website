import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const withBundleAnalyzerConfig = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  turbopack: {},
  // The chat and MCP routes read blog frontmatter from disk at runtime; make
  // sure the posts ship inside those functions.
  outputFileTracingIncludes: {
    "/api/chat": ["./src/content/blog/**/*.mdx"],
    "/api/mcp": ["./src/content/blog/**/*.mdx"],
  },
  // Renamed blog slugs: keep old links working.
  async redirects() {
    return [
      {
        source: "/blog/beyondsoft",
        destination: "/blog/micro-frontend-boundaries-that-leaked",
        permanent: true,
      },
      {
        source: "/:locale(en|zh|ms)/blog/beyondsoft",
        destination: "/:locale/blog/micro-frontend-boundaries-that-leaked",
        permanent: true,
      },
    ];
  },
};

export default withBundleAnalyzerConfig(withNextIntl(nextConfig));
