//src/services/userLogin.service.ts

import { Service } from 'typedi';
import { UserLoginRepository } from '@/repositories/userLogin.repository';
import { HttpException } from '@/exceptions/HttpException';
import bcrypt from 'bcryptjs';
import UserLogin from '@/models/userLogin';

@Service()
export class UserLoginService {
  constructor(private readonly userLoginRepository: UserLoginRepository) {}

  // Create a new user login (including password hashing)

async createUserLogin(userName: string, password: string, salt: string, userId: string): Promise<UserLogin> {
  try {
    const existingUserLogin = await this.userLoginRepository.getUserLogin(userName);
    if (existingUserLogin) {
      throw new HttpException(409, `User login with userName ${userName} already exists.`);
    }

    const hashedPassword = await bcrypt.hash(password, salt);
    return await this.userLoginRepository.createUserLogin(userName, hashedPassword, salt, userId);
  } catch (error) {
    throw new HttpException(500, `Error creating user login: ${error.message}`);
  }
}


  // Get user login by userName
  async getUserLogin(userName: string): Promise<UserLogin | null> {
    try {
      const userLogin = await this.userLoginRepository.getUserLogin(userName);
      if (!userLogin) {
        throw new HttpException(404, `User login with username ${userName} not found.`);
      }
      return userLogin;
    } catch (error) {
      throw new HttpException(500, `Error retrieving user login: ${error.message}`);
    }
  }

  // Verify the password when a user logs in
  async verifyPassword(userName: string, password: string): Promise<boolean> {
    try {
      const userLogin = await this.getUserLogin(userName);

      // If user login exists, compare the password with the hashed password
      if (userLogin) {
        const isPasswordValid = bcrypt.compareSync(password, userLogin.password);
        return isPasswordValid;
      }
      return false;
    } catch (error) {
      throw new HttpException(500, `Error verifying password: ${error.message}`);
    }
  }

  // Update a user login (e.g., change password)

async updatePassword(userName: string, password: string, salt: string): Promise<UserLogin> {
  try {
    const userLogin = await this.userLoginRepository.getUserLogin(userName);
    if (!userLogin) {
      throw new HttpException(404, `User login with username ${userName} not found.`);
    }

    const hashedPassword = await bcrypt.hash(password, salt);
    return await this.userLoginRepository.updatePassword(userName, hashedPassword, salt);
  } catch (error) {
    throw new HttpException(500, `Error updating password: ${error.message}`);
  }
}


  // Delete a user login by userName
  async deleteUserLogin(userName: string): Promise<boolean> {
    try {
      return await this.userLoginRepository.deleteUserLogin(userName);
    } catch (error) {
      throw new HttpException(500, `Error deleting user login: ${error.message}`);
    }
  }
}
