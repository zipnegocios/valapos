import {
  LoginAdminUseCase,
  LogoutAdminUseCase,
  VerifyAdminSessionUseCase,
  VerifyExternalApiKeyUseCase,
} from "@/application/use-cases/auth/auth-use-cases";
import {
  CreateTestimonialUseCase,
  DeleteTestimonialUseCase,
  GetSiteSettingsUseCase,
  ListTestimonialsUseCase,
  UpdateSiteSettingsUseCase,
  UpdateTestimonialUseCase,
} from "@/application/use-cases/cms/manage-cms";
import { SyncDailyBcvRateUseCase } from "@/application/use-cases/cms/sync-bcv-rate";
import { CreateLeadUseCase } from "@/application/use-cases/leads/create-lead";
import { GetLeadDetailUseCase } from "@/application/use-cases/leads/get-lead-detail";
import { ListLeadsUseCase } from "@/application/use-cases/leads/list-leads";
import {
  AddLeadNoteUseCase,
  AttachLeadFileUseCase,
  DeleteLeadAttachmentUseCase,
  ExportLeadsCsvUseCase,
  GetLeadAttachmentDownloadUseCase,
  GetLeadStatsUseCase,
} from "@/application/use-cases/leads/manage-lead-extras";
import { UpdateLeadUseCase } from "@/application/use-cases/leads/update-lead";
import {
  ListMediaSlotsUseCase,
  ResetMediaSlotUseCase,
  UpsertMediaSlotUseCase,
} from "@/application/use-cases/media/manage-media";
import type { IStorageService } from "@/domain/repositories/storage-service";
import { getAppEnv } from "./config/env";
import { DrizzleAuthRepository } from "./db/repositories/drizzle-auth-repository";
import {
  DrizzleSiteSettingRepository,
  DrizzleTestimonialRepository,
} from "./db/repositories/drizzle-cms-repository";
import { DrizzleLeadRepository } from "./db/repositories/drizzle-lead-repository";
import { DrizzleMediaRepository } from "./db/repositories/drizzle-media-repository";
import { DolarApiExchangeRateProvider } from "./external/dolarapi-exchange-rate-provider";
import { CryptoTokenService, ScryptPasswordHasher } from "./security/crypto";
import { LocalStorageService } from "./storage/local-storage-service";
import { R2StorageService } from "./storage/r2-storage-service";

function createContainer() {
  const env = getAppEnv();

  const leadRepo = new DrizzleLeadRepository();
  const mediaRepo = new DrizzleMediaRepository();
  const testimonialRepo = new DrizzleTestimonialRepository();
  const settingRepo = new DrizzleSiteSettingRepository();
  const authRepo = new DrizzleAuthRepository();

  const storageService: IStorageService = env.r2
    ? new R2StorageService(env.r2)
    : new LocalStorageService();

  const passwordHasher = new ScryptPasswordHasher();
  const tokenService = new CryptoTokenService(env.sessionSecret);
  const exchangeRateProvider = new DolarApiExchangeRateProvider();
  const syncDailyBcvRate = new SyncDailyBcvRateUseCase(exchangeRateProvider, settingRepo);

  return {
    storageProvider: storageService.provider,
    storageService,
    useCases: {
      // Leads
      createLead: new CreateLeadUseCase(leadRepo),
      listLeads: new ListLeadsUseCase(leadRepo),
      getLeadDetail: new GetLeadDetailUseCase(leadRepo),
      updateLead: new UpdateLeadUseCase(leadRepo),
      addLeadNote: new AddLeadNoteUseCase(leadRepo),
      attachLeadFile: new AttachLeadFileUseCase(leadRepo, storageService),
      getLeadAttachmentDownload: new GetLeadAttachmentDownloadUseCase(
        leadRepo,
        storageService,
      ),
      deleteLeadAttachment: new DeleteLeadAttachmentUseCase(leadRepo, storageService),
      getLeadStats: new GetLeadStatsUseCase(leadRepo),
      exportLeadsCsv: new ExportLeadsCsvUseCase(leadRepo),

      // Media R2 / Local
      listMediaSlots: new ListMediaSlotsUseCase(mediaRepo),
      upsertMediaSlot: new UpsertMediaSlotUseCase(mediaRepo, storageService),
      resetMediaSlot: new ResetMediaSlotUseCase(mediaRepo, storageService),

      // Testimonials & Settings
      listTestimonials: new ListTestimonialsUseCase(testimonialRepo),
      createTestimonial: new CreateTestimonialUseCase(testimonialRepo),
      updateTestimonial: new UpdateTestimonialUseCase(testimonialRepo),
      deleteTestimonial: new DeleteTestimonialUseCase(testimonialRepo),
      getSiteSettings: new GetSiteSettingsUseCase(settingRepo),
      updateSiteSettings: new UpdateSiteSettingsUseCase(settingRepo, () =>
        syncDailyBcvRate.invalidateCache(),
      ),
      syncDailyBcvRate,

      // Auth & External API
      loginAdmin: new LoginAdminUseCase(authRepo, passwordHasher, tokenService),
      verifyAdminSession: new VerifyAdminSessionUseCase(authRepo, tokenService),
      logoutAdmin: new LogoutAdminUseCase(authRepo, tokenService),
      verifyExternalApiKey: new VerifyExternalApiKeyUseCase(
        authRepo,
        tokenService,
        env.externalApiKey,
      ),
    },
  };
}

export type AppContainer = ReturnType<typeof createContainer>;

const globalForContainer = globalThis as unknown as {
  valaAppContainer?: AppContainer;
};

export function getContainer(): AppContainer {
  if (!globalForContainer.valaAppContainer) {
    globalForContainer.valaAppContainer = createContainer();
  }
  return globalForContainer.valaAppContainer;
}
