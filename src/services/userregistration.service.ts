
//src/services/userregistration.service.ts

import { Service } from "typedi";
import { HttpException } from "@/exceptions/HttpException";
import { UserRegistrationRepository } from "../repositories/userregistration.repository";
import UserRegistration from "@/models/userRegistration";
import { generateOtp, sendOtp } from "@/utils/otpUtils"; 

@Service()
export class UserRegistrationService {
  constructor(private userRegistrationRepository: UserRegistrationRepository) {}

  async requestOtp(mobileNumber: string): Promise<string> {
    if (!/^[0-9]{10,15}$/.test(mobileNumber)) {
      throw new HttpException(400, "Invalid mobile number format");
    }

    const existingUser = await this.userRegistrationRepository.findByMobile(mobileNumber);
    if (!existingUser) {
      throw new HttpException(404, "User not found");
    }

    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes
    
    //  Use mobileNumber // existingUser.id
    await this.userRegistrationRepository.updateOtp(mobileNumber, otp, otpExpiry);
    await sendOtp(mobileNumber, otp);
    
    return "OTP sent successfully";
  }

  async verifyOtp(mobileNumber: string, otp: string): Promise<boolean> {
    if (!/^[0-9]{6}$/.test(otp)) {
      throw new HttpException(400, "Invalid OTP format");
    }

    const isValid = await this.userRegistrationRepository.verifyOtp(mobileNumber, otp);
    if (!isValid) {
      throw new HttpException(401, "Invalid or expired OTP");
    }
    
    return true;
  }

  /**
   * Get user by mobile number
   */
  async getUserByMobile(mobileNumber: string): Promise<UserRegistration> {
    if (!/^[0-9]{10,15}$/.test(mobileNumber)) {
      throw new HttpException(400, "Invalid mobile number format");
    }

    const user = await this.userRegistrationRepository.findByMobile(mobileNumber);
    if (!user) {
      throw new HttpException(404, "User not found");
    }

    return user;
  }

  // Inside userregistration.service.ts

async getUserById(id: number): Promise<UserRegistration> {
  if (!id || isNaN(id)) {
    throw new HttpException(400, "Invalid user ID");
  }

  const user = await this.userRegistrationRepository.findById(id);
  if (!user) {
    throw new HttpException(404, "User not found");
  }

  return user;
}

}
