// src/dtos/userLogin.dto.ts

import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateUserLoginDto {
  @IsString()
  @IsNotEmpty()
  userName!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  salt!: string;

  @IsUUID()
  @IsNotEmpty()
  userId!: string;
}

export class UpdatePasswordDto {
  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  salt!: string;
}

export class UserLoginResponseDto {
  userName!: string;
  password!: string;
  salt!: string;
  userId!: string;
  createdAt!: Date;
  updatedAt!: Date;
}
