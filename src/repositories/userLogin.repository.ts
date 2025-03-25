import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import UserLogin from '@/models/userLogin';
import { CreateUserLoginDto, UpdateUserLoginDto } from '@/dtos/userLogin.dto';

@Service()
export class UserLoginRepository {
  // Get login details by username
  public async getUserLoginByUserName(userName: string): Promise<UserLogin | null> {
    try {
      return await UserLogin.findOne({ where: { userName } });
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }

  // Get login details by userId
  public async getUserLoginByUserId(userId: string): Promise<UserLogin | null> {
    try {
      return await UserLogin.findOne({
        where: { userId },
        attributes: ['userName', 'password', 'salt', 'createdAt', 'updatedAt', 'userId'] // Get all columns
      });
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }
  

  // Create a new user login entry
  public async createUserLogin(createUserLoginDto: CreateUserLoginDto): Promise<UserLogin> {
    try {
      const { userName, password, salt, userId } = createUserLoginDto;

      // Ensure unique username
      const existingUser = await this.getUserLoginByUserName(userName);
      if (existingUser) {
        throw new HttpException(400, 'Username already exists');
      }

      return await UserLogin.create({ userName, password, salt, userId: userId ?? null });
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }

  // Update login details (excluding userName)
  public async updateUserLogin(userName: string, updateUserLoginDto: UpdateUserLoginDto): Promise<UserLogin> {
    try {
      const userLogin = await this.getUserLoginByUserName(userName);
      if (!userLogin) {
        throw new HttpException(404, 'User login not found');
      }

      // Prevent updating userName
      const { userName: _, ...updateData } = updateUserLoginDto;

      return await userLogin.update(updateData);
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }

  // Update user password
  public async updateUserPassword(userName: string, password: string, salt: string): Promise<boolean> {
    try {
      const userLogin = await this.getUserLoginByUserName(userName);
      if (!userLogin) {
        throw new HttpException(404, 'User login not found');
      }
      await userLogin.update({ password, salt });
      return true;
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }

  // Delete user login entry
  public async deleteUserLogin(userName: string): Promise<void> {
    try {
      const userLogin = await this.getUserLoginByUserName(userName);
      if (!userLogin) {
        throw new HttpException(404, 'User login not found');
      }
  
      await userLogin.destroy(); // Fix: No need to check return value
    } catch (error) {
      console.error(error);
      throw new HttpException(500, 'Internal server error');
    }
  }
  
}
