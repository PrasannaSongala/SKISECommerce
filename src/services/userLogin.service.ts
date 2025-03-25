//src/services/userLogin.service.ts

import { Service } from 'typedi';
import { UserLoginRepository } from '@/repositories/userLogin.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import { UserLoginDto, CreateUserLoginDto, UpdateUserLoginDto, UserLoginListResponseDto } from '@/dtos/userLogin.dto';
import UserLogin from '@/models/userLogin';
import bcrypt from 'bcrypt';

@Service()
export class UserLoginService {
  constructor(
    private readonly userLoginRepository: UserLoginRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  // Get user login by username
  async getUserLoginByUserName(userName: string): Promise<UserLoginListResponseDto> {
    try {
      if (!userName) {
        throw new HttpException(400, 'Username is required');
      }
      const userLogin = await this.userLoginRepository.getUserLoginByUserName(userName);
      if (!userLogin) {
        throw new HttpException(404, 'User login not found');
      }
      return this.autoMapper.mapper.map(userLogin, UserLogin, UserLoginListResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error retrieving user login: ${error.message}`);
    }
  }
  

  // Get user login by userId
async getUserLoginByUserId(userId: string): Promise<UserLoginListResponseDto> {
    try {
      const userLogin = await this.userLoginRepository.getUserLoginByUserId(userId);
  
      if (!userLogin) {
        throw new HttpException(404, 'User login not found');
      }
  
      // Ensure all columns are included in mapping
      return this.autoMapper.mapper.map(userLogin, UserLogin, UserLoginListResponseDto);
    } catch (error) {
      console.error('Error retrieving user login by userId:', error);
      throw new HttpException(500, `Error retrieving user login by userId: ${error.message}`);
    }
  }
  
  // Create new user login
  async createUserLogin(createUserLoginDto: CreateUserLoginDto): Promise<UserLoginListResponseDto> {
    try {
      const { userName, password, salt } = createUserLoginDto;
      
      if (!userName || !password || !salt) {
        throw new HttpException(400, 'Username, password, and salt are required');
      }
  
      const existingUser = await this.userLoginRepository.getUserLoginByUserName(userName);
      if (existingUser) {
        throw new HttpException(409, 'User login already exists');
      }
      
      const newUserLogin = await this.userLoginRepository.createUserLogin(createUserLoginDto);
      return this.autoMapper.mapper.map(newUserLogin, UserLogin, UserLoginListResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error creating user login: ${error.message}`);
    }
  }
  

  // Update user login
  async updateUserLogin(userName: string, updateUserLoginDto: UpdateUserLoginDto): Promise<UserLoginListResponseDto> {
    try {
      if (Object.keys(updateUserLoginDto).length === 0) {
        throw new HttpException(400, 'Update data cannot be empty');
      }

      const updatedUserLogin = await this.userLoginRepository.updateUserLogin(userName, {
        userName, // Ensure userName is included
        ...updateUserLoginDto,
      });

      return this.autoMapper.mapper.map(updatedUserLogin, UserLogin, UserLoginListResponseDto);
    } catch (error) {
      console.error(error); // Log the error
      if (error.status === 404) {
        throw new HttpException(404, 'User login not found');
      }
      throw new HttpException(500, `Error updating user login: ${error.message}`);
    }
  }
  

  // Update user password
  // Update user password
  async updateUserPassword(userName: string, password: string, salt: string): Promise<boolean> {
    try {
      if (!password || password.length < 8) {
        throw new HttpException(400, 'Password must be at least 8 characters long');
      }
      if (!salt) {
        throw new HttpException(400, 'Salt is required');
      }

      const hashedPassword = await bcrypt.hash(password, 10); // Hash password before saving
      return await this.userLoginRepository.updateUserPassword(userName, hashedPassword, salt);
    } catch (error) {
      console.error(error);
      if (error.status === 404) {
        throw new HttpException(404, 'User login not found');
      }
      throw new HttpException(500, `Error updating user password: ${error.message}`);
    }
  }
  
  
  

  // Delete user login
  async deleteUserLogin(userName: string): Promise<{ message: string }> {
    try {
      await this.userLoginRepository.deleteUserLogin(userName);
      return { message: 'User login deleted successfully' };
    } catch (error) {
      if (error.status === 404) {
        throw new HttpException(404, 'User login not found');
      }
      throw new HttpException(500, `Error deleting user login: ${error.message}`);
    }
  }
  
}