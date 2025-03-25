//src/services/userregistration.service.ts

import { Service } from 'typedi';
import { UserRegistrationRepository } from '@/repositories/userregistration.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import { UserRegistrationDto, CreateUserRegistrationDto, UpdateUserRegistrationDto, UserRegistrationResponseDto } from '@/dtos/userregistration.dto';
import UserRegistration from '@/models/userRegistration';

@Service()
export class UserRegistrationService {
  constructor(
    private readonly userRegistrationRepository: UserRegistrationRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  async getLookUpUser(mobileNumber: string): Promise<UserRegistration | null> {
    try {
      const user = await this.userRegistrationRepository.getLookUpUser(mobileNumber);
      if (!user) {
        throw new HttpException(404, `User with mobile number ${mobileNumber} not found.`);
      }
      return user;
    } catch (error) {
      throw new HttpException(500, `An error occurred while retrieving user with mobile number ${mobileNumber}: ${error.message}`);
    }
  }

  async createLookUpUser(mobileNumber: string, otp: number): Promise<UserRegistration> {
    try {
      const existingUser = await this.userRegistrationRepository.getLookUpUser(mobileNumber);
      if (existingUser) {
        throw new HttpException(409, `A user with mobile number ${mobileNumber} already exists.`);
      }
      return await this.userRegistrationRepository.createLookUpUser(mobileNumber, otp);
    } catch (error) {
      throw new HttpException(500, `Could not create user with mobile number ${mobileNumber}. Possible database issue: ${error.message}`);
    }
  }

  async deleteLookUpUser(mobileNumber: string): Promise<boolean> {
    try {
      const deleted = await this.userRegistrationRepository.deleteLookUpUser(mobileNumber);
      if (!deleted) {
        throw new HttpException(404, `User with mobile number ${mobileNumber} not found or already deleted.`);
      }
      return deleted;
    } catch (error) {
      throw new HttpException(500, `Unexpected error while deleting user with mobile number ${mobileNumber}: ${error.message}`);
    }
  }

  async updateOtpSentCount(mobileNumber: string): Promise<void> {
    try {
      const user = await this.userRegistrationRepository.getLookUpUser(mobileNumber);
      if (!user) {
        throw new HttpException(404, `Cannot update OTP sent count: User with mobile number ${mobileNumber} not found.`);
      }
      await this.userRegistrationRepository.updateOtpSentCount(mobileNumber);
    } catch (error) {
      throw new HttpException(500, `Error updating OTP sent count for mobile number ${mobileNumber}: ${error.message}`);
    }
  }

  async updateOtpTriedCount(mobileNumber: string): Promise<void> {
    try {
      const user = await this.userRegistrationRepository.getLookUpUser(mobileNumber);
      if (!user) {
        throw new HttpException(404, `Cannot update OTP tried count: User with mobile number ${mobileNumber} not found.`);
      }
      await this.userRegistrationRepository.updateOtpTriedCount(mobileNumber);
    } catch (error) {
      throw new HttpException(500, `Error updating OTP tried count for mobile number ${mobileNumber}: ${error.message}`);
    }
  }

  async getAllLookUpUser(limit: number, offset: number): Promise<UserRegistration[]> {
    try {
      const users = await this.userRegistrationRepository.getAllLookUpUser(limit, offset);
      if (!users.length) {
        throw new HttpException(404, `No users found within the given range (limit: ${limit}, offset: ${offset}).`);
      }
      return users;
    } catch (error) {
      throw new HttpException(500, `Database error while retrieving lookup users (limit: ${limit}, offset: ${offset}): ${error.message}`);
    }
  }
}
