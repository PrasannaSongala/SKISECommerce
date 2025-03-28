//src/controllers/userRegistration.controller.ts

import { JsonController, Post, Body, UseBefore } from "routing-controllers";
import { OpenAPI, ResponseSchema } from "routing-controllers-openapi";
import { Service } from "typedi";
import { UserRegistrationService } from "@/services/userregistration.service";
import { validationMiddleware } from "@/middlewares/validation.middleware";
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
}
