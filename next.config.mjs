/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Optional: Since your MVP uses Canvas/PDF processing, expanding the server timeout can prevent Vercel 504 errors on heavy CVs.
  experimental: {
    serverComponentsExternalPackages: ["pdfjs-dist", "mammoth"],
  },
};

export default nextConfig;