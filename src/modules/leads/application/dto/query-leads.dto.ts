import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsInt,
  Min,
  Max,
  IsString,
  IsEnum,
  IsIn,
  IsNumber,
} from 'class-validator';
import { LeadStatus } from '../../domain/enums/lead-status.enum';

export class QueryLeadsDto {
  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Field to sort by',
    example: 'createdAt',
    enum: ['id', 'name', 'email', 'phone', 'status', 'value', 'createdAt'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['id', 'name', 'email', 'phone', 'status', 'value', 'createdAt'])
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({
    description: 'Filter by name (partial match)',
    example: 'John',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Filter by email (partial match)',
    example: 'john@example.com',
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({
    description: 'Filter by phone (partial match)',
    example: '+1-555-123',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Filter by status',
    example: 'new',
    enum: LeadStatus,
  })
  @IsOptional()
  @IsEnum(LeadStatus, { message: 'Status must be one of: new, contacted, qualified, lost' })
  status?: LeadStatus;

  @ApiPropertyOptional({
    description: 'Filter by value (exact match)',
    example: 5000.50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  value?: number;
}

