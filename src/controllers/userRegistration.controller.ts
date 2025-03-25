//src/controllers/userRegistration.controller.ts

import { JsonController, Get, Post, Put, Delete, Param, QueryParam, UseBefore } from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UserRegistrationService } from '@/services/userregistration.service';
import { CreateUserRegistrationDto, UserRegistrationResponseDto } from '@/dtos/userregistration.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

@Service()
@JsonController('/user-registration')
export class UserRegistrationController {
  constructor(private readonly userRegistrationService: UserRegistrationService) {}

  // Get all user registrations with pagination
  @Get('')
  @OpenAPI({
    summary: 'Get all user registrations',
    description: 'Returns a list of all user registrations with pagination support.',
  })
  async getAllUserRegistrations(
    @QueryParam('limit', { required: false }) limit: number = 100,
    @QueryParam('offset', { required: false }) offset: number = 0
  ): Promise<UserRegistrationResponseDto[]> {
    try {
      if (limit <= 0 || offset < 0) {
        throw new HttpException(400, 'Limit must be greater than zero and offset must be zero or positive.');
      }

      return await this.userRegistrationService.getAllLookUpUser(limit, offset);
    } catch (error) {
      throw new HttpException(500, `Error retrieving user registrations: ${error.message}`);
    }
  }

  // Get a user registration by mobile number
  @Get('/:mobileNumber')
  @OpenAPI({
    summary: 'Get user registration by mobile number',
    description: 'Retrieves user registration details based on mobile number.',
  })
  async getUserRegistrationByMobile(
    @Param('mobileNumber') mobileNumber: string
  ): Promise<UserRegistrationResponseDto> {
    try {
      const userRegistration = await this.userRegistrationService.getLookUpUser(mobileNumber);
      if (!userRegistration) {
        throw new HttpException(404, `User with mobile number ${mobileNumber} not found.`);
      }
      return userRegistration;
    } catch (error) {
      throw new HttpException(500, `Error retrieving user registration: ${error.message}`);
    }
  }

  // Create a new user registration
  @Post('/:mobileNumber')
  @OpenAPI({
    summary: 'Create a new user registration',
    description: 'Creates a new user registration by mobile number and OTP.',
  })
  @UseBefore(validationMiddleware(CreateUserRegistrationDto))
  async createUserRegistration(
    @Param('mobileNumber') mobileNumber: string,
    @QueryParam('otp') otp: string // OTP should be string as per model
  ): Promise<UserRegistrationResponseDto> {
    try {
      // Check if OTP is expired before creating a new registration
      await this.userRegistrationService.isOtpExpired(mobileNumber);

      // Check if OTP retry limit has been exceeded
      await this.userRegistrationService.isOtpRetryLimitExceeded(mobileNumber);

      return await this.userRegistrationService.createLookUpUser(mobileNumber, otp);
    } catch (error) {
      throw new HttpException(500, `Error creating user registration: ${error.message}`);
    }
  }

  // Delete a user registration by mobile number
  @Delete('/:mobileNumber')
  @OpenAPI({
    summary: 'Delete a user registration',
    description: 'Deletes a user registration using the mobile number.',
  })
  async deleteUserRegistration(
    @Param('mobileNumber') mobileNumber: string
  ): Promise<{ message: string }> {
    try {
      const deleted = await this.userRegistrationService.deleteLookUpUser(mobileNumber);
      if (!deleted) {
        throw new HttpException(404, `User with mobile number ${mobileNumber} not found or already deleted.`);
      }
      return { message: 'User registration deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting user registration: ${error.message}`);
    }
  }

  // Increment OTP sent counter
  @Put('/:mobileNumber/increment-otp-sent')
  @OpenAPI({
    summary: 'Increment OTP sent counter',
    description: 'Increments the OTP sent counter for the given mobile number.',
  })
  async incrementOtpSent(
    @Param('mobileNumber') mobileNumber: string
  ): Promise<{ message: string }> {
    try {
      await this.userRegistrationService.updateOtpSentCount(mobileNumber);
      return { message: 'OTP sent count incremented successfully' };
    } catch (error) {
      throw new HttpException(500, `Error incrementing OTP sent count: ${error.message}`);
    }
  }

  // Increment OTP tried counter
  @Put('/:mobileNumber/increment-otp-tried')
  @OpenAPI({
    summary: 'Increment OTP tried counter',
    description: 'Increments the OTP tried counter for the given mobile number.',
  })
  async incrementOtpTried(
    @Param('mobileNumber') mobileNumber: string
  ): Promise<{ message: string }> {
    try {
      await this.userRegistrationService.updateOtpTriedCount(mobileNumber);
      return { message: 'OTP tried count incremented successfully' };
    } catch (error) {
      throw new HttpException(500, `Error incrementing OTP tried count: ${error.message}`);
    }
  }
}
