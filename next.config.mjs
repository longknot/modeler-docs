import { createMDX } from "fumadocs-mdx/next";

import { basePath } from "./lib/base-path.mjs";

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 2 },
  reactStrictMode: true,
};

export default withMDX(config);
