import { LeadStatus } from '../enums/lead-status.enum';

export class Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  value: number;
  createdAt: Date;

  constructor(partial: Partial<Lead>) {
    Object.assign(this, partial);
  }
}

