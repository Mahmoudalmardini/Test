import { Lead as PrismaLead } from '@prisma/client';
import { Lead } from '../../domain/entities/lead.entity';
import { LeadStatus } from '../../domain/enums/lead-status.enum';

export class LeadMapper {
  static toDomain(prismaLead: PrismaLead): Lead {
    return new Lead({
      id: prismaLead.id,
      name: prismaLead.name,
      email: prismaLead.email,
      phone: prismaLead.phone,
      status: prismaLead.status as LeadStatus,
      value: prismaLead.value.toNumber(),
      createdAt: prismaLead.createdAt,
    });
  }

  static toDomainArray(prismaLeads: PrismaLead[]): Lead[] {
    return prismaLeads.map((lead) => this.toDomain(lead));
  }
}

