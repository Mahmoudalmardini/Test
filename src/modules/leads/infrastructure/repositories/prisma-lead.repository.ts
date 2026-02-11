import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../database/prisma.service';
import {
  ILeadRepository,
  LeadFilters,
  LeadPagination,
  LeadSorting,
} from '../../domain/repositories/lead.repository.interface';
import { Lead } from '../../domain/entities/lead.entity';
import { LeadMapper } from '../mappers/lead.mapper';

@Injectable()
export class PrismaLeadRepository implements ILeadRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhereClause(filters: LeadFilters): Prisma.LeadWhereInput {
    const where: Prisma.LeadWhereInput = {};

    if (filters.name) {
      where.name = {
        contains: filters.name,
        mode: 'insensitive',
      };
    }

    if (filters.email) {
      where.email = {
        contains: filters.email,
        mode: 'insensitive',
      };
    }

    if (filters.phone) {
      where.phone = {
        contains: filters.phone,
        mode: 'insensitive',
      };
    }

    if (filters.status) {
      where.status = filters.status as any;
    }

    if (filters.value !== undefined) {
      where.value = filters.value;
    }

    return where;
  }

  private buildOrderBy(sorting: LeadSorting): Prisma.LeadOrderByWithRelationInput {
    return {
      [sorting.sortBy]: sorting.order,
    };
  }

  async findAll(
    filters: LeadFilters,
    pagination: LeadPagination,
    sorting: LeadSorting,
  ): Promise<Lead[]> {
    const where = this.buildWhereClause(filters);
    const orderBy = this.buildOrderBy(sorting);
    const skip = (pagination.page - 1) * pagination.limit;

    const leads = await this.prisma.lead.findMany({
      where,
      orderBy,
      skip,
      take: pagination.limit,
    });

    return LeadMapper.toDomainArray(leads);
  }

  async count(filters: LeadFilters): Promise<number> {
    const where = this.buildWhereClause(filters);
    return this.prisma.lead.count({ where });
  }

  async findAllForExport(filters: LeadFilters, sorting: LeadSorting): Promise<Lead[]> {
    const where = this.buildWhereClause(filters);
    const orderBy = this.buildOrderBy(sorting);

    const leads = await this.prisma.lead.findMany({
      where,
      orderBy,
    });

    return LeadMapper.toDomainArray(leads);
  }
}

