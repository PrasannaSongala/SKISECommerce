//src/controllers/userLogin.controller.ts

import { JsonController, Get, Post, Put, Delete, Param, Body, QueryParam, UseBefore } from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UserLoginService } from '@/services/userLogin.service';
import { UserLoginResponseDto, CreateUserLoginDto, UpdatePasswordDto } from '@/dtos/userLogin.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

@Service()
@JsonController('/user-login')
export class UserLoginController {
  constructor(private readonly userLoginService: UserLoginService) {}

  // Get user login by userName
  @Get('/:userName')
  @OpenAPI({
    summary: 'Get user login by user name',
    description: 'Retrieve user login details based on the userName.',
  })
  async getUserLoginByUserName(@Param('userName') userName: string): Promise<UserLoginResponseDto> {
    try {
      const userLogin = await this.userLoginService.getUserLogin(userName);
      if (!userLogin) {
        throw new HttpException(404, `User login with username ${userName} not found.`);
      }
      return userLogin;
    } catch (error) {
      throw new HttpException(500, `Error retrieving user login: ${error.message}`);
    }
  }

  // Create a new user login
  @Post('/')
@OpenAPI({
  summary: 'Create a new user login',
  description: 'Creates a new user login with the given userName, password, and userId.',
})
@UseBefore(validationMiddleware(CreateUserLoginDto))
async createUserLogin(
  @Body() createUserLoginDto: CreateUserLoginDto
): Promise<UserLoginResponseDto> {
  try {
    const { userName, password, salt, userId } = createUserLoginDto;
    return await this.userLoginService.createUserLogin(userName, password, salt, userId);  // 4 arguments
  } catch (error) {
    throw new HttpException(500, `Error creating user login: ${error.message}`);
  }
}


// Update password for user login
@Put('/:userName')
@OpenAPI({
  summary: 'Update user login password',
  description: 'Updates the password for an existing user login.',
})
@UseBefore(validationMiddleware(UpdatePasswordDto))
async updatePassword(
  @Param('userName') userName: string,
  @Body() updatePasswordDto: UpdatePasswordDto
): Promise<UserLoginResponseDto> {
  try {
    const { password, salt } = updatePasswordDto;
    return await this.userLoginService.updatePassword(userName, password, salt);  // 3 arguments
  } catch (error) {
    throw new HttpException(500, `Error updating password: ${error.message}`);
  }
}


  // Delete user login by userName
  @Delete('/:userName')
  @OpenAPI({
    summary: 'Delete user login',
    description: 'Deletes the user login for the given userName.',
  })
  async deleteUserLogin(@Param('userName') userName: string): Promise<{ message: string }> {
    try {
      const deleted = await this.userLoginService.deleteUserLogin(userName);
      if (!deleted) {
        throw new HttpException(404, `User login with username ${userName} not found.`);
      }
      return { message: 'User login deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting user login: ${error.message}`);
    }
  }
}
