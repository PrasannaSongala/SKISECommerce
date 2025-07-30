//src/services/auth.service.ts

import { Service } from 'typedi';
import bcrypt from 'bcrypt';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';
import { UnauthorizedError, BadRequestError } from 'routing-controllers';
import UserRegistration from '@/models/userRegistration';
import User from '@/models/user';
import UserLogin from '@/models/userLogin';

@Service()
export class AuthService {
  private OTP_EXPIRY_MINUTES = 5;

  // ----------------- SEND OTP -----------------
  async sendOtp(mobileNumber: string, purpose: 'signup' | 'reset' = 'signup') {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = dayjs().add(this.OTP_EXPIRY_MINUTES, 'minute').toDate();

    const [entry, created] = await UserRegistration.findOrCreate({
      where: { mobileNumber },
      defaults: {
        otp,
        otpExpiry: expiry,
        numberOfOtpSent: 1,
        numberOfOtpTried: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    if (!created) {
      if (entry.numberOfOtpSent >= 5) {
        throw new Error('Too many OTPs requested. Please try again later.');
      }

      await entry.update({
        otp,
        otpExpiry: expiry,
        numberOfOtpSent: entry.numberOfOtpSent + 1,
        updatedAt: new Date(),
      });
    }

 console.log(`[OTP SENT] ${mobileNumber}: ${otp}`); // Integrate with SMS service in production

return {
  message: 'OTP sent successfully',
  ...(process.env.NODE_ENV !== 'production' && { otp }), //   include OTP only in dev
};

  }

  // ----------------- VERIFY OTP -----------------
  async verifyOtp(mobileNumber: string, otp: string, purpose: 'signup' | 'reset' = 'signup') {
    const entry = await UserRegistration.findOne({ where: { mobileNumber } });
    if (!entry) throw new Error('Mobile number not registered for OTP.');

    if (entry.otp?.trim() !== otp.trim()) {
      await entry.increment('numberOfOtpTried');
      throw new Error('Invalid OTP');
    }

    if (new Date() > new Date(entry.otpExpiry!)) {
      throw new Error('OTP expired');
    }

    await entry.update({ otp: null, otpExpiry: null, numberOfOtpTried: 0 });

    if (purpose === 'signup') {
      const userExists = await User.findOne({ where: { mobileNumber } });
      if (userExists) throw new Error('User already registered');
    }

    return { message: 'OTP verified successfully' };
  }

  // ----------------- CREATE ACCOUNT -----------------
  async createAccount({
    mobileNumber,
    password,
    fullName,
  }: {
    mobileNumber: string;
    password: string;
    fullName: string;
  }) {
    const existingUser = await User.findOne({ where: { mobileNumber } });
    if (existingUser) throw new Error('User already exists');

    const userId = uuidv4();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.create({
      id: userId,
      mobileNumber,
      fullName,
      isMobileConfirmed: 1,
      createdBy: 'self',
      updatedBy: 'self',
    });

    await UserLogin.create({
      userId,
      userName: mobileNumber,
      password: hashedPassword,
      salt,
    });

    return { message: 'Account created successfully', userId };
  }

  // ----------------- LOGIN -----------------
  async login({ mobileNumber, password }: { mobileNumber: string; password: string }) {
  console.log('[AUTH LOGIN] Input:', { mobileNumber, password });

  if (!mobileNumber || !password) {
    throw new BadRequestError('Mobile number and password are required');
  }

  const login = await UserLogin.findOne({ where: { userName: mobileNumber } });

  if (!login) {
    console.error('[AUTH LOGIN] User not found for:', mobileNumber);
    throw new UnauthorizedError('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, login.password);
  if (!isMatch) {
    console.error('[AUTH LOGIN] Password mismatch for:', mobileNumber);
    throw new UnauthorizedError('Invalid credentials');
  }

  const token = `mock-token-${login.userId}`;

  return {
    message: 'Login successful',
    token,
    userId: login.userId,
  };
}


  // ----------------- RESET PASSWORD -----------------
  async resetPassword(mobileNumber: string, newPassword: string) {
    const login = await UserLogin.findOne({ where: { userName: mobileNumber } });
    if (!login) throw new Error('User not found');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await login.update({ password: hashedPassword, salt });
    return { message: 'Password reset successful' };
  }
}
