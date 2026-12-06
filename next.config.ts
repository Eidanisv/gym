import type { NextConfig } from "next";

// Publicação no GitHub Pages: site 100% estático (o app roda todo no navegador).
//   STATIC_EXPORT=1             gera a pasta `out/`
//   NEXT_PUBLIC_BASE_PATH=/repo o Pages serve em usuario.github.io/<repo>/
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.STATIC_EXPORT === "1" && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  ...(basePath && { basePath, assetPrefix: basePath }),
};
export default nextConfig;
