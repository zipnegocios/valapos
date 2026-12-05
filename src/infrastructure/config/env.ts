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

export function getAppEnv(): AppEnv {
  const r2AccountId = process.env.R2_ACCOUNT_ID?.trim();
  const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const r2BucketName = process.env.R2_BUCKET_NAME?.trim();
  const r2PublicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.trim()?.replace(/\/+$/, "");

  const hasR2 = Boolean(
    r2AccountId && r2AccessKeyId && r2SecretAccessKey && r2BucketName && r2PublicBaseUrl,
  );

  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    databaseUrl:
      process.env.DATABASE_URL ??
      "postgresql://vala:vala_dev_password@localhost:5432/vala_web",
    sessionSecret:
      process.env.SESSION_SECRET ?? "vala-dev-session-secret-change-in-production",
    externalApiKey: process.env.EXTERNAL_API_KEY?.trim() || undefined,
    r2: hasR2
      ? {
          accountId: r2AccountId!,
          accessKeyId: r2AccessKeyId!,
          secretAccessKey: r2SecretAccessKey!,
          bucketName: r2BucketName!,
          publicBaseUrl: r2PublicBaseUrl!,
        }
      : null,
    defaultWhatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "584120000000",
    defaultBcvRate: Number(process.env.NEXT_PUBLIC_DEFAULT_BCV_RATE ?? "64.50") || 64.5,
  };
}
