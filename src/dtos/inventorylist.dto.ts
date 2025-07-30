// src/dtos/inventorylist.dto.ts

import { AutoMap } from '@automapper/classes';
import { IsBoolean, IsOptional, IsInt, IsString, Length } from 'class-validator';
import { Type } from 'class-transformer';

// DTO for Inventory List
export class InventoryListDto {
  @AutoMap()
  @IsInt()
  @Type(() => Number)
  public id!: number;

  @AutoMap()
  @IsString()
  @Length(1, 50)
  public name!: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public brandId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public categoryId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number | null;

  
}

// DTO for Creating an Inventory List
export class CreateInventoryListDto {
  @AutoMap()
  @IsString()
  @Length(1, 50)
  public name!: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public brandId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public categoryId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number | null;

  
}

// DTO for Updating an Inventory List
export class UpdateInventoryListDto {
  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public id?: number;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public brandId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public categoryId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number | null;

}

// DTO for Inventory List Response (Single/Multiple)
export class InventoryListResponseDto {
  @AutoMap()
  @IsInt()
  @Type(() => Number)
  public id!: number;

  @AutoMap()
  @IsString()
  @Length(1, 50)
  public name!: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public brandId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public categoryId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsString()
  public brandName?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public categoryName?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public locationName?: string;
}

// DTO for Inventory List List Response
export class InventoryListListResponseDto {
  @AutoMap()
  @IsInt()
  @Type(() => Number)
  public id!: number;

  @AutoMap()
  @IsString()
  @Length(1, 50)
  public name!: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public brandId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public categoryId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number | null;

  

  @AutoMap()
  @IsOptional()
  @IsString()
  public brandName?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public categoryName?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public locationName?: string;
}

export interface BulkInventoryItemDto {
  productId: number;
  quantity: number;
  baseCost: number;
}

export interface AddBulkInventoryDto {
  sellerId: number;
  invoiceId: string;
  purchaseDate: Date;
  vehicleNumber: string;
  inventoryList: BulkInventoryItemDto[];
  transportationCost?: number;
  loadingCost?: number;
  unloadingCost?: number;
  tax?: number;
  otherCosts?: number;
}
