import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
};

export default config;
