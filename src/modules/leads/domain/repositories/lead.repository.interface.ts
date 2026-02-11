import { Lead } from '../entities/lead.entity';

export interface LeadFilters {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  value?: number;
}

export interface LeadPagination {
  page: number;
  limit: number;
}

export interface LeadSorting {
  sortBy: string;
  order: 'asc' | 'desc';
}

export interface ILeadRepository {
  findAll(
    filters: LeadFilters,
    pagination: LeadPagination,
    sorting: LeadSorting,
  ): Promise<Lead[]>;
  count(filters: LeadFilters): Promise<number>;
  findAllForExport(filters: LeadFilters, sorting: LeadSorting): Promise<Lead[]>;
}

export const LEAD_REPOSITORY = Symbol('LEAD_REPOSITORY');

