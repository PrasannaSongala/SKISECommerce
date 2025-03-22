//src/dtos/notifications.dto.ts

import { IsNotEmpty, IsBoolean, IsEnum, IsString, IsOptional, IsUUID, IsNumber } from "class-validator";
import { Type } from "class-transformer";

// Define notification types
export enum NotificationType {
  OrderUpdate = "OrderUpdate",
  CancellationRequest = "CancellationRequest",
  CancellationApproved = "CancellationApproved",
  CancellationRejected = "CancellationRejected",
  Payment = "Payment",
  General = "General",
}

// DTO for creating a notification
export class CreateNotificationDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsOptional()
@IsNumber()
@Type(() => Number)
orderId?: number;

  @IsEnum(NotificationType)
  @IsNotEmpty()
  type: NotificationType;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}

// DTO for updating a notification (e.g., marking as read)
export class UpdateNotificationDto {
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
