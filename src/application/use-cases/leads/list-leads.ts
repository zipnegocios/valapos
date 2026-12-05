import { listLeadsFilterSchema } from "@/application/dto/lead-dto";
import { ValidationError } from "@/domain/errors/domain-error";
import type { ILeadRepository, PaginatedLeads } from "@/domain/repositories/lead-repository";

export class ListLeadsUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(rawFilters: Record<string, unknown>): Promise<PaginatedLeads> {
    const parsed = listLeadsFilterSchema.safeParse(rawFilters);
    if (!parsed.success) {
      throw new ValidationError("Filtros de búsqueda inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const { status, externalStatus, businessType, search, updatedSince, page, limit } = parsed.data;

    return this.leadRepo.list({
      status,
      externalStatus,
      businessType,
      search: search || undefined,
      updatedSince: updatedSince ? new Date(updatedSince) : undefined,
      page,
      limit,
    });
  }
}
