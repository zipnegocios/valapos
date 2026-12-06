export interface AppEnv {
  nodeEnv: string;
  databaseUrl: string;
  sessionSecret: string;
  externalApiKey: string | undefined;
  r2: {
    accountId: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucketName: string;
    publicBaseUrl: string;
  } | null;
  defaultWhatsappNumber: string;
  defaultBcvRate: number;
}

function cleanEnvValue(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim() || undefined;
  }
  return trimmed || undefined;
}

export function getAppEnv(): AppEnv {
  const r2AccountId = cleanEnvValue(process.env.R2_ACCOUNT_ID);
  const r2AccessKeyId = cleanEnvValue(process.env.R2_ACCESS_KEY_ID);
  const r2SecretAccessKey = cleanEnvValue(process.env.R2_SECRET_ACCESS_KEY);
  const r2BucketName = cleanEnvValue(process.env.R2_BUCKET_NAME);
  const r2PublicBaseUrl = (
    cleanEnvValue(process.env.R2_PUBLIC_BASE_URL) ??
    cleanEnvValue(process.env.R2_PUBLIC_URL)
  )?.replace(/\/+$/, "");

  const hasR2 = Boolean(
    r2AccountId && r2AccessKeyId && r2SecretAccessKey && r2BucketName && r2PublicBaseUrl,
  );

  return {
    nodeEnv: cleanEnvValue(process.env.NODE_ENV) ?? "development",
    databaseUrl:
      cleanEnvValue(process.env.DATABASE_URL) ??
      "postgresql://vala:vala_dev_password@localhost:5432/vala_web",
    sessionSecret:
      cleanEnvValue(process.env.SESSION_SECRET) ??
      "vala-dev-session-secret-change-in-production",
    externalApiKey: cleanEnvValue(process.env.EXTERNAL_API_KEY),
    r2: hasR2
      ? {
          accountId: r2AccountId!,
          accessKeyId: r2AccessKeyId!,
          secretAccessKey: r2SecretAccessKey!,
          bucketName: r2BucketName!,
          publicBaseUrl: r2PublicBaseUrl!,
        }
      : null,
    defaultWhatsappNumber:
      cleanEnvValue(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) || "584120000000",
    defaultBcvRate:
      Number(cleanEnvValue(process.env.NEXT_PUBLIC_DEFAULT_BCV_RATE) ?? "64.50") || 64.5,
  };
}
