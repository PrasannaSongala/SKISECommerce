//src/repositories/userLogin.repository.ts

import { Service } from "typedi";
import { HttpException } from "../exceptions/HttpException";
import UserLogin from "@/models/userLogin";

@Service()
export class UserLoginRepository {
  async create(user: Partial<UserLogin>): Promise<UserLogin> {
    try {
      return await UserLogin.create(user);
    } catch (error) {
      console.error("Error creating user login:", error);
      throw new HttpException(500, "Database error while creating login session");
    }
  }

  async findByUserName(userName: string): Promise<UserLogin | null> {
    try {
      return await UserLogin.findOne({ where: { userName } });
    } catch (error) {
      console.error("Error fetching user login by username:", error);
      throw new HttpException(500, "Database error while fetching user login by username");
    }
  }
}
