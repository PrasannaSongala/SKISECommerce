// src/services/user.service.ts

import { Service } from 'typedi';
import { UserRepository } from '@/repositories/user.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import { UserDto, UpdateUserDto, CreateUserDto, UserListResponseDto } from '@/dtos/user.dto';
import User from '@/models/user';

@Service()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  // Get all users with pagination and optional filters
  async findAll(
    page: number = 1, 
    pageSize: number = 100, 
    filters?: { roleId?: number; mobileNumber?: string; fullName?: string }
  ): Promise<{ users: UserListResponseDto[], totalCount: number }> {
    try {
      const { users, totalCount } = await this.userRepository.getAllUsers(page, pageSize, filters);
      const userDtos = users.map(u => this.autoMapper.mapper.map(u, User, UserListResponseDto));
      return { users: userDtos, totalCount };
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving users: ${error.message}`);
    }
  }

  // Get a user by ID
  async getUserById(userId: string): Promise<UserListResponseDto> {
    try {
      const foundUser = await this.userRepository.getUserById(userId);
      return this.autoMapper.mapper.map(foundUser, User, UserListResponseDto);
    } catch (error: any) {
      if (error.status === 404) {
        throw new HttpException(404, 'User not found');
      }
      throw new HttpException(500, `Error retrieving user: ${error.message}`);
    }
  }

  // Create a new user
  async createUser(createUserDto: CreateUserDto): Promise<UserListResponseDto> {
    try {
      // Check if user with the same mobile number already exists
      const existingUser = await this.userRepository.getUserByMobileNumber(createUserDto.mobileNumber);
      if (existingUser) {
        throw new HttpException(400, 'User with this mobile number already exists');
      }

      // Create new user (transaction handled inside repository)
      const newUser = await this.userRepository.createUser(createUserDto);

      // Map the new User entity to UserListResponseDto and return
      return this.autoMapper.mapper.map(newUser, User, UserListResponseDto);
    } catch (error: any) {
      if (error.status === 400) {
        throw new HttpException(400, error.message);
      }
      throw new HttpException(500, `Error creating user: ${error.message}`);
    }
  }

  // Update a user by ID
  async updateUserById(userId: string, updateUserDto: UpdateUserDto): Promise<UserListResponseDto> {
    try {
      const updatedUser = await this.userRepository.updateUserById(userId, updateUserDto);
      return this.autoMapper.mapper.map(updatedUser, User, UserListResponseDto);
    } catch (error: any) {
      if (error.status === 400) {
        throw new HttpException(400, error.message);
      }
      if (error.status === 404) {
        throw new HttpException(404, 'User not found');
      }
      throw new HttpException(500, `Error updating user: ${error.message}`);
    }
  }

  // Soft delete a user by ID
  // deletedBy is required here per repo method signature
  async deleteUserById(userId: string, deletedBy: string): Promise<void> {
    if (!deletedBy) {
      throw new HttpException(400, 'deletedBy is required to delete user');
    }

    try {
      // getUserById throws 404 if not found or deleted
      await this.userRepository.getUserById(userId);

      await this.userRepository.deleteUserById(userId, deletedBy);
    } catch (error: any) {
      if (error.status === 404) {
        throw new HttpException(404, 'User not found');
      }
      if (error.status === 400) {
        throw new HttpException(400, error.message);
      }
      throw new HttpException(500, `Error deleting user: ${error.message}`);
    }
  }
}
