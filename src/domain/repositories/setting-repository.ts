import type { SiteSettingsMap } from "../entities/site-setting";

export interface ISiteSettingRepository {
  getAll(): Promise<SiteSettingsMap>;
  updateMany(partial: Partial<SiteSettingsMap>): Promise<SiteSettingsMap>;
}
