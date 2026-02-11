import { Injectable, Inject } from '@nestjs/common';
import { LEAD_REPOSITORY, ILeadRepository } from '../../domain/repositories/lead.repository.interface';
import { QueryLeadsDto } from '../dto/query-leads.dto';
import { PaginatedResponse } from '../../../../common/interfaces/paginated-response.interface';
import { Lead } from '../../domain/entities/lead.entity';

@Injectable()
export class LeadsService {
  constructor(
    @Inject(LEAD_REPOSITORY)
    private readonly leadRepository: ILeadRepository,
  ) {}

  async findAll(queryDto: QueryLeadsDto): Promise<PaginatedResponse<Lead>> {
    const filters = {
      name: queryDto.name,
      email: queryDto.email,
      phone: queryDto.phone,
      status: queryDto.status,
      value: queryDto.value,
    };

    const pagination = {
      page: queryDto.page || 1,
      limit: queryDto.limit || 10,
    };

    const sorting = {
      sortBy: queryDto.sortBy || 'createdAt',
      order: queryDto.order || 'desc',
    };

    const [data, total] = await Promise.all([
      this.leadRepository.findAll(filters, pagination, sorting),
      this.leadRepository.count(filters),
    ]);

    const totalPages = Math.ceil(total / pagination.limit);

    return {
      data,
      meta: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages,
      },
    };
  }
}

