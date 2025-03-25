import { AutoMap } from '@automapper/classes';
import { IsString, IsOptional, Length, IsUUID, IsDate, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

// DTO for User Login
export class UserLoginDto {
  @AutoMap()
  @IsString()
  @Length(1, 50)
  public userName!: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 128)
  public password?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 100)
  public salt?: string;

  @AutoMap()
  @Type(() => Date)
  @IsDate()
  public createdAt!: Date;

  @AutoMap()
  @Type(() => Date)
  @IsDate()
  public updatedAt!: Date;

  @AutoMap()
  @IsOptional()
  @IsUUID()
  public userId?: string;
}

// DTO for Creating User Login
export class CreateUserLoginDto {
  @AutoMap()
  @IsString()
  @Length(1, 50)
  public userName!: string;

  @AutoMap()
  @IsString()
  @Length(8, 128)
  public password!: string;

  @AutoMap()
  @IsString()
  @Length(1, 100)
  public salt!: string;

  @AutoMap()
  @IsOptional()
  @IsUUID()
  public userId?: string;
}

// DTO for Updating User Login
export class UpdateUserLoginDto {
  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  public userName?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(8, 128)
  public password?: string;

  @AutoMap()
  @IsOptional()
  @IsString()
  @Length(1, 100)
  public salt?: string;

  @AutoMap()
  @IsOptional()
  @IsUUID()
  public userId?: string;
}

// DTO for Updating User Password
export class UpdateUserPasswordDto {
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  public password!: string;

  @IsString()
  public salt!: string;
}

// DTO for User Login List Response
export class UserLoginListResponseDto {
    @AutoMap()
    @IsString()
    @Length(1, 50)
    public userName!: string;
  
    @AutoMap()
    @IsOptional()
    @IsString()
    @Length(1, 128)
    public password?: string;
  
    @AutoMap()
    @IsOptional()
    @IsString()
    @Length(1, 100)
    public salt?: string;
  
    @AutoMap()
    @Type(() => Date)
    @IsDate()
    public createdAt!: Date;
  
    @AutoMap()
    @Type(() => Date)
    @IsDate()
    public updatedAt!: Date;
  
    @AutoMap()
    @IsOptional()
    @IsUUID()
    public userId?: string;
}
