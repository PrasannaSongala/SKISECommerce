// src/dtos/user.dto.ts

import { AutoMap } from '@automapper/classes';
import { IsString, IsOptional, IsBoolean, Length, IsUUID, IsInt, IsNumber, IsNumberString } from 'class-validator';

// DTO for User
export class UserDto {
  @AutoMap()
  @IsUUID()
  public id!: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(10, 10)
  public mobileNumber?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public fullName?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public roleId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isMobileConfirmed?: boolean;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDeleted?: boolean;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public createdBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public updatedBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public deletedBy?: string | null;
}

export class CreateUserDto {


  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(10, 10)
  public mobileNumber?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public fullName?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public roleId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isMobileConfirmed?: boolean;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDeleted?: boolean;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public createdBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public updatedBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public deletedBy?: string | null;
}

// DTO for Updating a User
export class UpdateUserDto {
  @AutoMap()
  @IsOptional()
  @IsUUID()
  public id?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(10, 10)
  public mobileNumber?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public fullName?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public roleId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isMobileConfirmed?: boolean;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDeleted?: boolean;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public createdBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public updatedBy?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public deletedBy?: string | null;
}

// DTO for User List Response (Single/Multiple)
export class UserListResponseDto {
  @AutoMap()
  @IsUUID()
  public id!: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(10, 10)
  public mobileNumber?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public fullName?: string;

  @AutoMap()
  @IsOptional()
  @IsInt()
  public roleId?: number | null;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isMobileConfirmed?: boolean;

  @AutoMap()
  @IsOptional()
  @IsBoolean()
  public isDeleted?: boolean;
}
