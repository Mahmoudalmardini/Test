import { Module } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { LeadsController } from './presentation/controllers/leads.controller';
import { LeadsService } from './application/services/leads.service';
import { LeadsExportService } from './application/services/leads-export.service';
import { PrismaLeadRepository } from './infrastructure/repositories/prisma-lead.repository';
import { LEAD_REPOSITORY } from './domain/repositories/lead.repository.interface';

@Module({
  controllers: [LeadsController],
  providers: [
    LeadsService,
    LeadsExportService,
    PrismaService,
    {
      provide: LEAD_REPOSITORY,
      useClass: PrismaLeadRepository,
    },
  ],
  exports: [LeadsService, LeadsExportService, LEAD_REPOSITORY],
})
export class LeadsModule {}

