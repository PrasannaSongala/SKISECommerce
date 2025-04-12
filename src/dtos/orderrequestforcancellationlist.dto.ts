// src/dtos/orderrequestforcancellationlist.dto.ts

import { AutoMap } from '@automapper/classes';
import {
  IsString,
  IsBoolean,
  IsOptional,
  IsDate,
  IsNumber,
  IsEnum,
} from 'class-validator';

// Enum for cancellation status
export enum CancellationStatus {
  Requested = 'Requested',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Processed = 'Processed',
}

// Shared optional fields
class SharedOrderRequestForCancellationDto {
  @AutoMap()
  @IsOptional()
  @IsString()
  public reason?: string;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public active?: boolean;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public rejected?: boolean;

  @AutoMap()
  @IsOptional()
  @IsEnum(CancellationStatus)
  public status?: CancellationStatus;

  @AutoMap()
  @IsOptional()
  @IsNumber()
  public orderId?: number;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDeleted?: boolean;
}

// --- CREATE DTO (locationId is required) ---
export class CreateOrderRequestForCancellationDto extends SharedOrderRequestForCancellationDto {
  @AutoMap()
  @IsNumber()
  public locationId!: number;
}

// --- UPDATE DTO (locationId is optional) ---
export class UpdateOrderRequestForCancellationDto extends SharedOrderRequestForCancellationDto {
  @AutoMap()
  @IsOptional()
  @IsNumber()
  public id?: number;

  @AutoMap()
  @IsOptional()
  @IsNumber()
  public locationId?: number;
}

// --- FULL DTO (for reading full entity) ---
export class OrderRequestForCancellationDto extends SharedOrderRequestForCancellationDto {
  @AutoMap()
  @IsNumber()
  public id!: number;

  @AutoMap()
  @IsDate()
  public createdAt!: Date;

  @AutoMap()
  @IsDate()
  public updatedAt!: Date;

  @AutoMap()
  @IsNumber()
  public locationId!: number;
}

// --- RESPONSE DTO (same as full) ---
export class OrderRequestForCancellationResponseDto extends OrderRequestForCancellationDto {}

export class OrderRequestListResponse {
  message!: string;
  cancellationRequests!: OrderRequestForCancellationResponseDto[];
}

export class OrderRequestSingleResponse {
  message!: string;
  cancellationRequest!: OrderRequestForCancellationResponseDto;
}
