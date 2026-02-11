import { ApiProperty } from '@nestjs/swagger';
import { LeadStatus } from '../../domain/enums/lead-status.enum';

export class LeadResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'John Smith' })
  name: string;

  @ApiProperty({ example: 'john.smith@example.com' })
  email: string;

  @ApiProperty({ example: '+1-555-123-4567' })
  phone: string;

  @ApiProperty({ example: 'new', enum: LeadStatus })
  status: LeadStatus;

  @ApiProperty({ example: 5000.50 })
  value: number;

  @ApiProperty({ example: '2026-02-11T10:00:00.000Z' })
  createdAt: Date;
}

