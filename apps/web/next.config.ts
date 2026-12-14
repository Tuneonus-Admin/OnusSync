import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default function config(phase: string): NextConfig {
  // On Vercel the site must know the API: without it the contact form, careers and blog
  // would quietly break. Local builds may leave it out (the blog is then just empty).
  if (phase === PHASE_PRODUCTION_BUILD && process.env.VERCEL && !process.env.NEXT_PUBLIC_API_URL) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is missing. Add it in Vercel > Project Settings > Environment Variables " +
        "(value: https://api.tuneonus.com) for Production and Preview, then redeploy.",
    );
  }
  return nextConfig;
}
