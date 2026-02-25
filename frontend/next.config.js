/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Dev-only: proxy API calls to Firebase emulator
  async rewrites() {
    return process.env.NODE_ENV === "development"
      ? [
          {
            source: "/api/:path*",
            destination:
              "http://localhost:5001/sweet-gender-reveals-6032c/us-central1/:path*",
          },
        ]
      : [];
  },
};

module.exports = nextConfig;
