import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // The day used for the first paint, so prerendered pages match the browser. See useToday.
  env: { BUILD_DAY: new Date().toISOString().slice(0, 10) },
};

export default config;
