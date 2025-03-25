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
  public async createLookUpUser(mobileNumber: string, otp: number): Promise<UserRegistration> {
    try {
      return await UserRegistration.create({ mobileNumber, otp });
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
