// src/controllers/userRegistration.controller.ts

import { JsonController, Post, Get, Param, Body } from "routing-controllers";
import { OpenAPI } from "routing-controllers-openapi";
import { Service } from "typedi";
import { UserRegistrationService } from "@/services/userregistration.service";
import { HttpException } from "../exceptions/HttpException";

@Service()
@JsonController("/user-registration")
export class UserRegistrationController {
  constructor(private userRegistrationService: UserRegistrationService) {}

  @Post("/request-otp")
  @OpenAPI({ summary: "Request an OTP for user authentication" })
  async requestOtp(@Body() body: { mobileNumber: string }) {
    if (!body.mobileNumber) {
      throw new HttpException(400, "Mobile number is required");
    }

    return await this.userRegistrationService.requestOtp(body.mobileNumber);
  }

  @Post("/verify-otp")
  @OpenAPI({ summary: "Verify an OTP for user authentication" })
  async verifyOtp(@Body() body: { mobileNumber: string; otp: string }) {
    if (!body.mobileNumber || !body.otp) {
      throw new HttpException(400, "Mobile number and OTP are required");
    }

    return await this.userRegistrationService.verifyOtp(body.mobileNumber, body.otp);
  }

  @Get("/:mobileNumber")
  @OpenAPI({ summary: "Get user details by mobile number" })
  async getUserByMobile(@Param("mobileNumber") mobileNumber: string) {
    if (!mobileNumber) {
      throw new HttpException(400, "Mobile number is required");
    }

    return await this.userRegistrationService.getUserByMobile(mobileNumber);
  }


@Get("/id/:id")
@OpenAPI({ summary: "Get user details by user ID" })
async getUserById(@Param("id") id: number) {
  if (!id || isNaN(id)) {
    throw new HttpException(400, "Invalid user ID");
  }

  return await this.userRegistrationService.getUserById(id);
}

}
