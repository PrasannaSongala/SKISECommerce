//src/repositories/userLogin.repository.ts

import { Service } from 'typedi';
import UserLogin from '@/models/userLogin';
import { HttpException } from '@/exceptions/HttpException';
import bcrypt from 'bcryptjs';

@Service()
export class UserLoginRepository {
  // Find a user login by username
  public async getUserLoginByUsername(userName: string): Promise<UserLogin | null> {
    try {
      return await UserLogin.findOne({
        where: { userName },
        include: [UserLogin.associations.user],  // If you need to include associated User data
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving user login for username ${userName}: ${error.message}`);
    }
  }

  // Create a new user login
  public async createUserLogin(userName: string, password: string, salt: string, userId: string): Promise<UserLogin> {
    try {
      // Ensure password is hashed before saving to the database
      const hashedPassword = bcrypt.hashSync(password, salt);

      const userLogin = await UserLogin.create({
        userName,
        password: hashedPassword,
        salt,
        userId,
      });

      return userLogin;
    } catch (error) {
      throw new HttpException(500, `Error creating user login for username ${userName}: ${error.message}`);
    }
  }

   // Get user login by userName
   public async getUserLogin(userName: string): Promise<UserLogin | null> {
    try {
      return await UserLogin.findOne({ where: { userName } });
    } catch (error) {
      throw new Error(`Error retrieving user login: ${error.message}`);
    }
  }
  
  // Update user login password
  public async updatePassword(userName: string, newPassword: string, salt: string): Promise<UserLogin> {
    try {
      const userLogin = await this.getUserLoginByUsername(userName);
      if (!userLogin) {
        throw new HttpException(404, `User login for username ${userName} not found.`);
      }

      // Hash the new password before saving
      const hashedPassword = bcrypt.hashSync(newPassword, salt);

      userLogin.password = hashedPassword;
      userLogin.salt = salt;
      await userLogin.save(); // Save the updated password

      return userLogin;
    } catch (error) {
      throw new HttpException(500, `Error updating password for username ${userName}: ${error.message}`);
    }
  }

  // Delete a user login by username
  public async deleteUserLogin(userName: string): Promise<boolean> {
    try {
      const deletedRows = await UserLogin.destroy({ where: { userName } });
      return deletedRows > 0;
    } catch (error) {
      throw new HttpException(500, `Error deleting user login for username ${userName}: ${error.message}`);
    }
  }
}
