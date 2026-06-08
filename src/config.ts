import dotenv from "dotenv";

dotenv.config();

function requiredEnv(key: string): string {
  const value = process.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function envOrDefault(key: string, fallback: string): string {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value : fallback;
}

export const config = {
  port: Number(process.env.PORT ?? "8083"),
  databaseUrl:
    process.env.NODE_ENV === "production"
      ? requiredEnv("DATABASE_URL")
      : envOrDefault("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/gelisim_erp"),
  jwtSecret:
    process.env.NODE_ENV === "production" ? requiredEnv("JWT_SECRET") : envOrDefault("JWT_SECRET", "dev-secret-change-me")
};
