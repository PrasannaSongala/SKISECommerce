//src/dtos/homepage-asset.dto.ts

import { AutoMap } from '@automapper/classes';
import { IsInt, IsOptional, IsString, IsDate } from 'class-validator';

// Full DTO for Homepage Asset
export class HomepageAssetDto {
  @AutoMap()
  @IsInt()
  public id!: number;

  @AutoMap()
  @IsOptional()
  @IsString()
  public section_name?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public image_url?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public title?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public description?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public sort_order?: number;

  @AutoMap()
  @IsOptional()
  @IsDate()
  public createdAt?: Date;

  @AutoMap()
  @IsOptional()
  @IsDate()
  public updatedAt?: Date;
}

// DTO for Creating Homepage Asset
export class CreateHomepageAssetDto {
  @AutoMap()
  @IsOptional()
  @IsString()
  public section_name?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public image_url?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public title?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public description?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public sort_order?: number;
}

// DTO for Updating Homepage Asset
export class UpdateHomepageAssetDto {
  @AutoMap()
  @IsOptional()
  @IsString()
  public section_name?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public image_url?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public title?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public description?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public sort_order?: number;
}

// DTO for Homepage Asset Response
export class HomepageAssetResponseDto {
  @AutoMap()
  @IsInt()
  public id!: number;

  @AutoMap()
  @IsOptional()
  @IsString()
  public section_name?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public image_url?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public title?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public description?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public sort_order?: number;

  @AutoMap()
  @IsOptional()
  @IsDate()
  public createdAt?: Date;

  @AutoMap()
  @IsOptional()
  @IsDate()
  public updatedAt?: Date;
}
