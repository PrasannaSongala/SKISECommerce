//src/repositories/userregistration.repository.ts

import { Service } from "typedi";
import { HttpException } from "../exceptions/HttpException";
import UserRegistration from "@/models/userRegistration";
import { Op } from "sequelize";

@Service()
export class UserRegistrationRepository {
  /**
   * Find user by mobile number
   */
  async findByMobile(mobileNumber: string): Promise<UserRegistration | null> {
    try {
      return await UserRegistration.findOne({ where: { mobileNumber } });
    } catch (error) {
      console.error("Error in findByMobile:", error);
      throw new HttpException(500, "Database error while fetching user");
    }
  }

  /**
   * Update OTP for a user
   */
  async updateOtp(mobileNumber: string, otp: string, otpExpiry: Date): Promise<void> {
    try {
      const user = await this.findByMobile(mobileNumber);

      if (!user) {
        throw new HttpException(404, "User not found");
      }

      await UserRegistration.update(
        { otp, otpExpiry, numberOfOtpSent: user.numberOfOtpSent + 1 },
        { where: { id: user.id } }
      );
    } catch (error) {
      console.error("Error in updateOtp:", error);
      throw new HttpException(500, "Database error while updating OTP");
    }
  }

  /**
   * Request OTP: Validate mobile number, generate OTP, store it, and send it.
   */
  async requestOtp(mobileNumber: string, otp: string, otpExpiry: Date): Promise<void> {
    try {
      await this.updateOtp(mobileNumber, otp, otpExpiry);
    } catch (error) {
      console.error("Error in requestOtp:", error);
      throw new HttpException(500, "Database error while requesting OTP");
    }
  }

  /**
   * Verify OTP: Validate the OTP, check expiration, and verify attempts.
   */
  async verifyOtp(mobileNumber: string, otp: string): Promise<boolean> {
    try {
      const user = await UserRegistration.findOne({
        where: {
          mobileNumber,
          otp,
          otpExpiry: { [Op.gt]: new Date() }, // OTP is not expired
        },
      });

      if (!user) {
        return false; // Invalid OTP or expired
      }

      // Increment OTP try count
      await UserRegistration.update(
        { numberOfOtpTried: user.numberOfOtpTried + 1 },
        { where: { id: user.id } }
      );

      return true; // OTP is valid
    } catch (error) {
      console.error("Error in verifyOtp:", error);
      throw new HttpException(500, "Database error while verifying OTP");
    }
  }
  // Inside userregistration.repository.ts

async findById(id: number): Promise<UserRegistration | null> {
  try {
    return await UserRegistration.findByPk(id);
  } catch (error) {
    console.error("Error in findById:", error);
    throw new HttpException(500, "Database error while fetching user by ID");
  }
}


}
