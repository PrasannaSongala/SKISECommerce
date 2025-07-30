import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class SendOtpDto {
  @IsString()
  @IsNotEmpty()
  mobileNumber: string;
}

export class VerifyOtpDto {
  @IsString()
  mobileNumber: string;

  @IsString()
  otp: string;
}

export class SetPasswordDto {
  @IsString()
  mobileNumber: string;

  @IsString()
  password: string;
}

export class ProfileDetailsDto {
  @IsString() mobileNumber: string;
  @IsString() fullName: string;

  @IsOptional() @IsString() userType?: string;
  @IsOptional() @IsString() emailId?: string;
  @IsOptional() @IsString() gstin?: string;
  @IsOptional() @IsString() pan?: string;
  @IsOptional() @IsString() aadhaar?: string;
  @IsOptional() @IsString() line1?: string;
  @IsOptional() @IsString() line2?: string;
  @IsOptional() pincode?: number;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() alternateMobile?: string;
}
