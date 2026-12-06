import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://valapos.com").replace(
    /\/+$/,
    "",
  );
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/simulador"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
