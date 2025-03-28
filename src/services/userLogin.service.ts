//src/services/userLogin.service.ts

import { Service } from "typedi";
import { HttpException } from "@/exceptions/HttpException";
import { UserLoginRepository } from "../repositories/userLogin.repository";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

@Service()
export class UserLoginService {
  private userRepo: UserLoginRepository;

  constructor() {
    this.userRepo = new UserLoginRepository();
  }

  async loginUser(userName: string, password: string): Promise<string> {
    try {
      const user = await this.userRepo.findByUserName(userName);
      if (!user) {
        throw new HttpException(400, "Invalid username or password");
      }

      // Validate password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new HttpException(400, "Invalid username or password");
      }

      // Generate JWT Token
      const token = jwt.sign({ userId: user.userId, userName }, process.env.JWT_SECRET!, {
        expiresIn: "7d",
      });

      return token;
    } catch (error) {
      throw new HttpException(500, "Error while logging in user");
    }
  }
}
