//src/controllers/userLogin.controller.ts

import { JsonController, Get, Post, Put, Delete, Param, Body, UseBefore } from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UserLoginService } from '@/services/userLogin.service';
import { CreateUserLoginDto, UpdateUserLoginDto, UserLoginListResponseDto } from '@/dtos/userLogin.dto';
import { UpdateUserPasswordDto } from '@/dtos/userLogin.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

@Service()
@JsonController('/user-logins')
export class UserLoginController {
  constructor(private readonly userLoginService: UserLoginService) {}

  // Get user login by username
  @Get('/username/:userName')
  @OpenAPI({ summary: 'Get user login by username' })
  async getUserLoginByUserName(@Param('userName') userName: string): Promise<UserLoginListResponseDto> {
    try {
      return await this.userLoginService.getUserLoginByUserName(userName);
    } catch (error) {
      console.error(error);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  // Get user login by user ID
@Get('/userId/:userId')
@OpenAPI({ summary: 'Get user login by userId' })
async getUserLoginByUserId(@Param('userId') userId: string): Promise<UserLoginListResponseDto> {
  try {
    const userLogin = await this.userLoginService.getUserLoginByUserId(userId);

    if (!userLogin) {
      throw new HttpException(404, 'User login not found');
    }

    return userLogin;
  } catch (error) {
    console.error(`Error retrieving user login by userId (${userId}):`, error);
    throw new HttpException(error.status || 500, error.message || 'Internal server error');
  }
}


  // Create a new user login
  @Post('')
  @OpenAPI({ summary: 'Create a new user login' })
  @UseBefore(validationMiddleware(CreateUserLoginDto))
  async createUserLogin(@Body() createUserLoginDto: CreateUserLoginDto): Promise<UserLoginListResponseDto> {
    try {
      return await this.userLoginService.createUserLogin(createUserLoginDto);
    } catch (error) {
      console.error(error);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  // Update user login
  @Put('/:userName')
  @OpenAPI({ summary: 'Update user login' })
  @UseBefore(validationMiddleware(UpdateUserLoginDto))
  async updateUserLogin(
    @Param('userName') userName: string,
    @Body() updateUserLoginDto: UpdateUserLoginDto
  ): Promise<UserLoginListResponseDto> {
    try {
      return await this.userLoginService.updateUserLogin(userName, updateUserLoginDto);
    } catch (error) {
      console.error(error);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  // Update user password
  @Put('/:userName/password')
  @OpenAPI({ summary: 'Update user password' })
  @UseBefore(validationMiddleware(UpdateUserPasswordDto))
  async updateUserPassword(
    @Param('userName') userName: string,
    @Body() body: UpdateUserPasswordDto
  ): Promise<boolean> {
    try {
      return await this.userLoginService.updateUserPassword(userName, body.password, body.salt);
    } catch (error) {
      console.error(error);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  // Delete user login
  @Delete('/:userName')
  @OpenAPI({ summary: 'Delete user login' })
  async deleteUserLogin(@Param('userName') userName: string): Promise<{ message: string }> {
    try {
      return await this.userLoginService.deleteUserLogin(userName);
    } catch (error) {
      console.error(error);
      throw new HttpException(error.status || 500, error.message);
    }
  }
}
