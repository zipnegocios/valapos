import type { LeadDetail } from "@/domain/entities/lead";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type { ILeadRepository } from "@/domain/repositories/lead-repository";

export class GetLeadDetailUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(leadId: string): Promise<LeadDetail> {
    if (!leadId || leadId.trim().length < 5) {
      throw new ValidationError("ID de lead inválido");
    }

    const detail = await this.leadRepo.findDetailById(leadId);
    if (!detail) {
      throw new NotFoundError("Lead no encontrado");
    }
    return detail;
  }
}
