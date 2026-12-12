import type { NextConfig } from "next";

/**
 * Ảnh từ CMS (lib/cms.ts): Cloudinary (res.cloudinary.com/<cloud>/image/upload/…) hoặc,
 * khi be chưa cấu hình Cloudinary, ảnh lưu cục bộ trên chính CMS (CMS_URL/media/…).
 */
const cloud = process.env.CLOUDINARY_CLOUD_NAME;
const cmsUrl = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;
const isLocalCms = !!cmsUrl && ["localhost", "127.0.0.1"].includes(cmsUrl.hostname);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: cloud ? `/${cloud}/image/upload/**` : "/**" },
      ...(cmsUrl
        ? [
            {
              protocol: cmsUrl.protocol.replace(":", "") as "http" | "https",
              hostname: cmsUrl.hostname,
              port: cmsUrl.port,
              pathname: "/media/**",
            },
          ]
        : []),
    ],
    // CMS chạy trên máy (localhost) chỉ khi dev; web thật dùng Cloudinary
    dangerouslyAllowLocalIP: isLocalCms && process.env.NODE_ENV !== "production",
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  /**
   * Multi-Zones: vào admin bằng chính tên miền web (`<web>/admin`). Các đường dẫn của CMS chuyển tiếp sang CMS_URL;
   * CMS để mọi file riêng dưới /cms-static (be/next.config.ts) nên không đụng file của web. Không đặt CMS_URL → không chuyển tiếp.
   */
  async rewrites() {
    if (!cmsUrl) return [];
    const cms = cmsUrl.origin;
    return ["/admin", "/admin/:path+", "/api/admin/:path+", "/cms-static/:path+", "/media/:path+"].map((source) => ({
      source,
      destination: `${cms}${source}`,
    }));
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
