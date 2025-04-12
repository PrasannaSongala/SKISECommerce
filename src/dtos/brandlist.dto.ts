// src/dtos/brandlist.dto.ts

import { AutoMap } from '@automapper/classes';
import { IsBoolean, IsString, IsOptional, IsInt, Length } from 'class-validator';
import { Type } from 'class-transformer';

// DTO for Brand List
export class BrandListDto {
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
  @IsString()
  public link?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public type?: string;

  @AutoMap()
  @IsBoolean()
  public isDisabled!: boolean;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number;
}

// DTO for Creating a Brand
export class CreateBrandDto {
  @AutoMap()
  @IsString()
  @Length(1, 50)  
  public name!: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public link?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public type?: string;

  @AutoMap()
  @IsBoolean()
  public isDisabled!: boolean;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number;
}

// DTO for Updating a Brand
export class UpdateBrandDto {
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
  @IsString()
  public link?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public type?: string;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDisabled?: boolean;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number;
}

// DTO for Brand List Response (Single Brand)
export class BrandListResponseDto {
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
  @IsString()
  public link?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public type?: string;

  @AutoMap()
  @IsBoolean()
  public isDisabled!: boolean;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number;
}

// DTO for Brand List Response (List of Brands)
export class BrandListListResponseDto {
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
  @IsString()
  public link?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public type?: string;

  @AutoMap()
  @IsBoolean()
  public isDisabled!: boolean;

  @AutoMap()
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public locationId?: number;
}
