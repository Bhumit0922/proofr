import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["nodemailer", "mammoth", "unpdf"],
};

export default nextConfig;
