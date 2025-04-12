import { AutoMap } from '@automapper/classes';
import { IsString, IsOptional, IsEmail, IsDate, IsInt, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

// --- Location DTO (simplified version) ---
export class LocationDto {
  @AutoMap()
  @IsInt()
  public id!: number;

  @AutoMap()
  @IsOptional()
  @IsString()
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public address?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public city?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public state?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public pincode?: number;
}

// --- Base DTO ---
export class ContactUsDto {
  @AutoMap()
  @IsInt()
  @IsNotEmpty()
  public id!: number;  

  @AutoMap()
  @IsOptional()
  @IsString()
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsEmail()
  public email?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public message?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public status?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public note?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public locationId?: number;
}

// --- Create DTO ---
export class CreateContactUsDto {
  @AutoMap()
  @IsString()
  @IsNotEmpty()
  public name!: string;  

  @AutoMap()
  @IsEmail()
  @IsNotEmpty()
  public email!: string;  

  @AutoMap()
  @IsString()
  @IsNotEmpty()
  public message!: string;  

  @AutoMap()
  @IsOptional()
  @IsString()
  public status?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public note?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public locationId?: number;
}

// --- Update DTO ---
export class UpdateContactUsDto {
  @AutoMap()
  @IsOptional()
  @IsString()
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsEmail()
  public email?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public message?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public status?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public note?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public locationId?: number;
}

// --- Response DTO ---
export class ContactUsResponseDto {
  @AutoMap()
  @IsInt()
  public id!: number;  

  @AutoMap()
  @IsOptional()
  @IsString()
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsEmail()
  public email?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public message?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public status?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public note?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public locationId?: number;

  @AutoMap(() => LocationDto)
  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  public location?: LocationDto;
}

// --- List DTO (simplified version of response) ---
export class ContactUsListResponseDto {
  @AutoMap()
  @IsInt()
  public id!: number;  

  @AutoMap()
  @IsOptional()
  @IsString()
  public name?: string;

  @AutoMap()
  @IsOptional()
  @IsEmail()
  public email?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public message?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public status?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  public note?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public locationId?: number;

  @AutoMap(() => LocationDto)
  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  public location?: LocationDto;
}
