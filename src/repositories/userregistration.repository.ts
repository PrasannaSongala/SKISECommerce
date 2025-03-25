//src/repositories/userregistration.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import UserRegistration from '@/models/userRegistration';

@Service()
export class UserRegistrationRepository {
  // Retrieve all user registrations with pagination
  public async getAllUserRegistrations(page: number = 1, pageSize: number = 100): Promise<{ userRegistrations: UserRegistration[], totalCount: number }> {
    try {
      const userRegistrations = await UserRegistration.findAll({
        limit: pageSize,
        offset: (page - 1) * pageSize,
      });
      const totalCount = await UserRegistration.count();
      return { userRegistrations, totalCount };
    } catch (error) {
      throw new HttpException(500, `Error retrieving user registrations: ${error.message}`);
    }
  }

  // Get a user registration by mobile number
  public async getLookUpUser(mobileNumber: string): Promise<UserRegistration | null> {
    try {
      return await UserRegistration.findOne({ where: { mobileNumber } });
    } catch (error) {
      throw new HttpException(500, `Error retrieving lookup user: ${error.message}`);
    }
  }

  // Create a new lookup user
  public async createLookUpUser(mobileNumber: string, otp: string): Promise<UserRegistration> {
    try {
      // Generate OTP expiry (e.g., 10 minutes from now)
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
      return await UserRegistration.create({ mobileNumber, otp, otpExpiry });
    } catch (error) {
      throw new HttpException(500, `Error creating lookup user: ${error.message}`);
    }
  }

  // Delete a lookup user by mobile number
  public async deleteLookUpUser(mobileNumber: string): Promise<boolean> {
    try {
      const deletedRows = await UserRegistration.destroy({ where: { mobileNumber } });
      return deletedRows > 0;
    } catch (error) {
      throw new HttpException(500, `Error deleting lookup user: ${error.message}`);
    }
  }

  // Increment OTP sent counter
  public async updateOtpSentCount(mobileNumber: string): Promise<void> {
    try {
      await UserRegistration.increment('numberOfOtpSent', { where: { mobileNumber } });
    } catch (error) {
      throw new HttpException(500, `Error incrementing OTP sent count: ${error.message}`);
    }
  }

  // Increment OTP tried counter
  public async updateOtpTriedCount(mobileNumber: string): Promise<void> {
    try {
      await UserRegistration.increment('numberOfOtpTried', { where: { mobileNumber } });
    } catch (error) {
      throw new HttpException(500, `Error incrementing OTP tried count: ${error.message}`);
    }
  }

  // Check if OTP is expired for a user
  public async isOtpExpired(mobileNumber: string): Promise<boolean> {
    try {
      const user = await UserRegistration.findOne({ where: { mobileNumber } });
      if (!user) throw new HttpException(404, 'User not found');
      
      const currentTime = new Date();
      return user.otpExpiry ? currentTime > new Date(user.otpExpiry) : false;
    } catch (error) {
      throw new HttpException(500, `Error checking OTP expiry: ${error.message}`);
    }
  }

  // Check if OTP retry limit exceeded
  public async isOtpRetryLimitExceeded(mobileNumber: string): Promise<boolean> {
    try {
      const user = await UserRegistration.findOne({ where: { mobileNumber } });
      if (!user) throw new HttpException(404, 'User not found');
      
      return user.numberOfOtpTried >= 5; // If OTP tried attempts exceed or equal to 5
    } catch (error) {
      throw new HttpException(500, `Error checking OTP retry limit: ${error.message}`);
    }
  }

  // Retrieve all lookup users with pagination
  public async getAllLookUpUser(limit: number, offset: number): Promise<UserRegistration[]> {
    try {
      return await UserRegistration.findAll({
        raw: true,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving lookup users: ${error.message}`);
    }
  }
}
