import { Controller, Get, Query, UseGuards, Header, StreamableFile } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { LeadsService } from '../../application/services/leads.service';
import { LeadsExportService } from '../../application/services/leads-export.service';
import { QueryLeadsDto } from '../../application/dto/query-leads.dto';
import { LeadResponseDto } from '../../application/dto/lead-response.dto';
import { ApiPaginatedResponse } from '../../../../common/decorators/api-paginated-response.decorator';
import { PaginatedResponse } from '../../../../common/interfaces/paginated-response.interface';
import { Lead } from '../../domain/entities/lead.entity';

@ApiTags('Leads')
@Controller('api/leads')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeadsController {
  constructor(
    private readonly leadsService: LeadsService,
    private readonly leadsExportService: LeadsExportService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of leads with filtering and sorting' })
  @ApiPaginatedResponse(LeadResponseDto)
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - Invalid or missing JWT token',
    schema: {
      example: {
        statusCode: 401,
        timestamp: '2026-02-11T10:00:00.000Z',
        path: '/api/leads',
        message: 'Unauthorized',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Bad Request - Invalid query parameters',
    schema: {
      example: {
        statusCode: 400,
        timestamp: '2026-02-11T10:00:00.000Z',
        path: '/api/leads',
        message: 'Validation failed',
        errors: ['sortBy must be one of the following values: id, name, email, phone, status, value, createdAt'],
      },
    },
  })
  async findAll(@Query() queryDto: QueryLeadsDto): Promise<PaginatedResponse<Lead>> {
    return this.leadsService.findAll(queryDto);
  }

  @Get('export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="leads.csv"')
  @ApiOperation({ summary: 'Export leads to CSV with filtering and sorting' })
  @ApiResponse({
    status: 200,
    description: 'CSV file with leads data',
    content: {
      'text/csv': {
        schema: {
          type: 'string',
          example: 'id,name,email,phone,status,value,createdAt\n123,John Smith,john@example.com,+1-555-123-4567,new,5000.50,2026-02-11T10:00:00.000Z',
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  async exportCsv(@Query() queryDto: QueryLeadsDto): Promise<StreamableFile> {
    const csvContent = await this.leadsExportService.exportToCsv(queryDto);
    const buffer = Buffer.from(csvContent, 'utf-8');
    return new StreamableFile(buffer);
  }
}

