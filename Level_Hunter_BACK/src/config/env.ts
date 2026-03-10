const requiredEnv = ["DATABASE_URL", "JWT_SECRET", "RESEND_API_KEY", "FRONTEND_URL"] as const;

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  DATABASE_URL: process.env["DATABASE_URL"]!,
  JWT_SECRET: process.env["JWT_SECRET"]!,
  PORT: Number(process.env["PORT"] ?? 3000),
  NODE_ENV: process.env["NODE_ENV"] ?? "development",
  RESEND_API_KEY: process.env["RESEND_API_KEY"]!,
  FRONTEND_URL: process.env["FRONTEND_URL"]!,
};
