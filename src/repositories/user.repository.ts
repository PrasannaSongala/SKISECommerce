// src/repositories/user.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import User from '@/models/user';
import Role from '@/models/roles';
import { CreateUserDto, UpdateUserDto } from '@/dtos/user.dto';
import { Op } from 'sequelize';

@Service()
export class UserRepository {
  // Retrieve users with optional filters & pagination
  public async getAllUsers(
    page: number = 1,
    pageSize: number = 100,
    filters?: {
      roleId?: number;
      mobileNumber?: string;
      fullName?: string;
    }
  ): Promise<{ users: User[]; totalCount: number }> {
    try {
      const whereClause: any = { isDeleted: false };

      if (filters?.roleId) {
        whereClause.roleId = filters.roleId;
      }

      if (filters?.mobileNumber) {
        whereClause.mobileNumber = { [Op.like]: `%${filters.mobileNumber}%` };
      }

      if (filters?.fullName) {
        whereClause.fullName = { [Op.like]: `%${filters.fullName}%` };
      }

      const { rows: users, count: totalCount } = await User.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Role,
            as: 'role',
            attributes: ['id', 'name', 'description'],
          },
        ],
        limit: pageSize,
        offset: (page - 1) * pageSize,
        order: [['createdAt', 'DESC']],
      });

      return { users, totalCount };
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving users: ${error.message}`);
    }
  }

  // Get user by ID with role info
  public async getUserById(userId: string): Promise<User> {
    try {
      const foundUser = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: 'role',
            attributes: ['id', 'name', 'description'],
          },
        ],
      });
      if (!foundUser || foundUser.isDeleted) {
        throw new HttpException(404, 'User not found');
      }
      return foundUser;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving user: ${error.message}`);
    }
  }

  // Get a user by mobile number (only non-deleted users)
public async getUserByMobileNumber(mobileNumber: string): Promise<User | null> {
  try {
    const foundUser = await User.findOne({
      where: {
        mobileNumber,
        isDeleted: false,
      },
      include: [
        {
          model: Role,
          as: 'role', // <-- add this alias to match association
          attributes: ['id', 'name', 'description'],
        },
      ],
    });
    return foundUser;
  } catch (error: any) {
    throw new HttpException(500, `Error retrieving user by mobile number: ${error.message}`);
  }
}


  // Create a new user with transaction support
  public async createUser(createUserDto: CreateUserDto): Promise<User> {
    const transaction = await User.sequelize!.transaction();
    try {
      const newUser = await User.create(
        {
          ...createUserDto,
          isMobileConfirmed: createUserDto.isMobileConfirmed ?? false,
          isDeleted: false,
        },
        { transaction }
      );

      await transaction.commit();
      return newUser;
    } catch (error: any) {
      await transaction.rollback();
      if (error.name === 'SequelizeValidationError') {
        throw new HttpException(
          400,
          `Validation Error: ${error.errors.map((e: any) => e.message).join(', ')}`
        );
      }
      throw new HttpException(500, `Error creating user: ${error.message}`);
    }
  }

  // Update user by ID with transaction support
  public async updateUserById(userId: string, updateUserDto: UpdateUserDto): Promise<User> {
    const transaction = await User.sequelize!.transaction();
    try {
      const foundUser = await this.getUserById(userId);

      if (foundUser.isDeleted) {
        throw new HttpException(400, 'Cannot update a deleted user');
      }

      const updatedUser = await foundUser.update(
        {
          ...updateUserDto,
          updatedBy: updateUserDto.updatedBy ?? 'System',
        },
        { transaction }
      );

      await transaction.commit();
      return updatedUser;
    } catch (error: any) {
      await transaction.rollback();
      throw new HttpException(500, `Error updating user: ${error.message}`);
    }
  }

  // Soft delete user by ID with transaction support; deletedBy must be passed
  public async deleteUserById(userId: string, deletedBy: string): Promise<void> {
    if (!deletedBy) {
      throw new HttpException(400, 'deletedBy is required to delete user');
    }

    const transaction = await User.sequelize!.transaction();
    try {
      const foundUser = await this.getUserById(userId);

      if (foundUser.isDeleted) {
        throw new HttpException(400, 'User is already deleted');
      }

      await foundUser.update(
        {
          isDeleted: true,
          deletedBy,
          updatedBy: deletedBy,
        },
        { transaction }
      );

      await transaction.commit();
    } catch (error: any) {
      await transaction.rollback();
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, `Error deleting user: ${error.message}`);
    }
  }
}
