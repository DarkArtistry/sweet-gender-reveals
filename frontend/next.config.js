/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_EXPORT === "1";

const nextConfig = {
  // Static export only during production build (NEXT_EXPORT=1)
  ...(isExport ? { output: "export" } : {}),
  images: {
    unoptimized: true,
  },
  // Dev-only rewrites: map /r/:code and /success/:code to flat pages
  // (In production, Firebase Hosting rewrites handle this)
  ...(isExport
    ? {}
    : {
        async rewrites() {
          return [
            { source: "/r/:shortCode", destination: "/r" },
            { source: "/success/:shortCode", destination: "/success" },
          ];
        },
      }),
};

module.exports = nextConfig;
