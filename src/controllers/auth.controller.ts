//src/controllers/auth.controller.ts

import {
  JsonController,
  Post,
  Body,
  BadRequestError,
} from 'routing-controllers';
import { Service } from 'typedi';
import { AuthService } from '@/services/auth.service';
import { UserLoginDto } from '@/dtos/userLogin.dto';

@Service()
@JsonController('/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ----------------- SEND OTP (SIGNUP) -----------------
  @Post('/signup')
  async signup(@Body() body: { mobileNumber: string }) {
    const mobileNumber = body.mobileNumber?.trim();
    if (!mobileNumber) throw new BadRequestError('Mobile number is required');
    return this.authService.sendOtp(mobileNumber);
  }

  // ----------------- VERIFY OTP (SIGNUP) -----------------
  @Post('/verify-otp')
  async verifyOtp(@Body() body: { mobileNumber: string; otp: string }) {
    const { mobileNumber, otp } = body;
    if (!mobileNumber?.trim() || !otp?.trim()) {
      throw new BadRequestError('Mobile number and OTP are required');
    }
    return this.authService.verifyOtp(mobileNumber.trim(), otp.trim());
  }

  // ----------------- CREATE PASSWORD -----------------
  @Post('/create-password')
  async createPassword(
    @Body() body: { mobileNumber: string; password: string; fullName: string }
  ) {
    const { mobileNumber, password, fullName } = body;
    if (!mobileNumber?.trim() || !password?.trim() || !fullName?.trim()) {
      throw new BadRequestError('Mobile number, full name, and password are required');
    }
    return this.authService.createAccount({
      mobileNumber: mobileNumber.trim(),
      password: password.trim(),
      fullName: fullName.trim(),
    });
  }

  // ----------------- LOGIN -----------------
@Post('/login')
async login(@Body({ validate: true }) body: UserLoginDto) {
  return this.authService.login({
    mobileNumber: body.mobileNumber.trim(),
    password: body.password.trim(),
  });
}




  // ----------------- SEND OTP (FORGOT PASSWORD) -----------------
  @Post('/forgot-password')
  async forgotPassword(@Body() body: { mobileNumber: string }) {
    const mobileNumber = body.mobileNumber?.trim();
    if (!mobileNumber) throw new BadRequestError('Mobile number is required');
    return this.authService.sendOtp(mobileNumber, 'reset');
  }

  // ----------------- VERIFY OTP (FOR RESET) -----------------
  @Post('/verify-reset-otp')
  async verifyResetOtp(@Body() body: { mobileNumber: string; otp: string }) {
    const { mobileNumber, otp } = body;
    if (!mobileNumber?.trim() || !otp?.trim()) {
      throw new BadRequestError('Mobile number and OTP are required');
    }
    return this.authService.verifyOtp(mobileNumber.trim(), otp.trim(), 'reset');
  }

  // ----------------- RESET PASSWORD -----------------
  @Post('/reset-password')
  async resetPassword(@Body() body: { mobileNumber: string; newPassword: string }) {
    const { mobileNumber, newPassword } = body;
    if (!mobileNumber?.trim() || !newPassword?.trim()) {
      throw new BadRequestError('Mobile number and new password are required');
    }
    return this.authService.resetPassword(mobileNumber.trim(), newPassword.trim());
  }
}
