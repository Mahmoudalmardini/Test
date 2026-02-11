import { Injectable, Inject } from '@nestjs/common';
import { LEAD_REPOSITORY, ILeadRepository } from '../../domain/repositories/lead.repository.interface';
import { QueryLeadsDto } from '../dto/query-leads.dto';
import { Lead } from '../../domain/entities/lead.entity';

@Injectable()
export class LeadsExportService {
  constructor(
    @Inject(LEAD_REPOSITORY)
    private readonly leadRepository: ILeadRepository,
  ) {}

  async exportToCsv(queryDto: QueryLeadsDto): Promise<string> {
    const filters = {
      name: queryDto.name,
      email: queryDto.email,
      phone: queryDto.phone,
      status: queryDto.status,
      value: queryDto.value,
    };

    const sorting = {
      sortBy: queryDto.sortBy || 'createdAt',
      order: queryDto.order || 'desc',
    };

    const leads = await this.leadRepository.findAllForExport(filters, sorting);

    return this.convertToCsv(leads);
  }

  private convertToCsv(leads: Lead[]): string {
    if (leads.length === 0) {
      return 'id,name,email,phone,status,value,createdAt\n';
    }

    // CSV Header
    const headers = ['id', 'name', 'email', 'phone', 'status', 'value', 'createdAt'];
    const csvHeader = headers.join(',');

    // CSV Rows
    const csvRows = leads.map((lead) => {
      return [
        lead.id,
        this.escapeCsvValue(lead.name),
        this.escapeCsvValue(lead.email),
        this.escapeCsvValue(lead.phone),
        lead.status,
        lead.value,
        lead.createdAt.toISOString(),
      ].join(',');
    });

    return [csvHeader, ...csvRows].join('\n');
  }

  private escapeCsvValue(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}

