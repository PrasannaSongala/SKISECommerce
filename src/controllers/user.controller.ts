//src/controllers/user.controller.ts

import {
  JsonController,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseBefore,
  QueryParam,
} from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UserService } from '@/services/user.service';
import {
  CreateUserDto,
  UpdateUserDto,
  UserListResponseDto,
} from '@/dtos/user.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

@Service()
@JsonController('/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // Get all users with optional filters and pagination
  @Get('')
  @OpenAPI({
    summary: 'Get all users',
    description:
      'Returns a list of all users, optionally filtered by pagination and filters.',
  })
  async getAllUsers(
    @QueryParam('page', { required: false }) page: number = 1,
    @QueryParam('pageSize', { required: false }) pageSize: number = 100,
    @QueryParam('roleId', { required: false }) roleId?: number,
    @QueryParam('mobileNumber', { required: false }) mobileNumber?: string,
    @QueryParam('fullName', { required: false }) fullName?: string
  ): Promise<{ users: UserListResponseDto[]; totalCount: number }> {
    try {
      if (page < 1 || pageSize < 1) {
        throw new HttpException(400, 'Page and PageSize must be greater than zero');
      }

      const filters = {
        roleId,
        mobileNumber,
        fullName,
      };

      const { users, totalCount } = await this.userService.findAll(
        page,
        pageSize,
        filters
      );
      return { users, totalCount };
    } catch (error) {
      this.handleError(error, 'Error retrieving users');
    }
  }

  // Get a user by ID
  @Get('/:id')
  @OpenAPI({
    summary: 'Get a user by ID',
    description: 'Returns details of a specific user by their ID',
  })
  async getUserById(@Param('id') id: string): Promise<UserListResponseDto> {
    try {
      return await this.userService.getUserById(id);
    } catch (error) {
      this.handleError(error, 'Error retrieving user');
    }
  }

  // Create a new user
  @Post('')
  @OpenAPI({
    summary: 'Create a new user',
    description: 'Creates a new user and returns the created user details',
  })
  @UseBefore(validationMiddleware(CreateUserDto))
  async createUser(@Body() createUserDto: CreateUserDto): Promise<UserListResponseDto> {
    try {
      return await this.userService.createUser(createUserDto);
    } catch (error) {
      this.handleError(error, 'Error creating user');
    }
  }

  // Update an existing user by ID
  @Put('/:id')
  @OpenAPI({
    summary: 'Update a user by ID',
    description: 'Updates the details of a specific user by their ID',
  })
  @UseBefore(validationMiddleware(UpdateUserDto))
  async updateUserById(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserListResponseDto> {
    try {
      return await this.userService.updateUserById(id, updateUserDto);
    } catch (error) {
      this.handleError(error, 'Error updating user');
    }
  }

  // Delete a user by ID, requires deletedBy in query param or body (depending on your API design)
  @Delete('/:id')
  @OpenAPI({
    summary: 'Delete a user by ID',
    description: 'Deletes a specific user by their ID',
  })
  async deleteUserById(
    @Param('id') id: string,
    @QueryParam('deletedBy', { required: true }) deletedBy: string
  ): Promise<{ message: string }> {
    try {
      if (!deletedBy) {
        throw new HttpException(400, 'deletedBy query parameter is required');
      }
      await this.userService.deleteUserById(id, deletedBy);
      return { message: 'User successfully deleted' };
    } catch (error) {
      this.handleError(error, 'Error deleting user');
    }
  }

  // Centralized error handling method
  private handleError(error: any, message: string): never {
    console.error(`${message}:`, error);

    if (error instanceof HttpException) {
      throw error;
    }

    if (error.status === 404) {
      throw new HttpException(404, `User not found: ${error.message}`);
    }

    throw new HttpException(500, `${message}: ${error.message || error}`);
  }
}
