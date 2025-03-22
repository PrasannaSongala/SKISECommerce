import { 
    JsonController, Get, Post, Put, Delete, Param, Body, UseBefore, QueryParam 
  } from 'routing-controllers';
  import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
  import { Service } from 'typedi';
  import notificationService from '@/services/notification.service';
  import { CreateNotificationDto, UpdateNotificationDto } from "@/dtos/notifications.dto";
  import { validationMiddleware } from '@/middlewares/validation.middleware';
  import { HttpException } from '@/exceptions/HttpException';
  import Notification from '@/models/notifications';
  
  @Service()
  @JsonController('/notifications')
  export class NotificationController {
  
    /**
     * Create a new notification
     */
    @Post()
    @UseBefore(validationMiddleware(CreateNotificationDto, 'body'))
    @OpenAPI({ summary: "Create a new notification" })
    async createNotification(@Body() dto: CreateNotificationDto): Promise<Notification> {
      return await notificationService.createNotification(dto);
    }
  
    /**
     * Get all notifications for a user (Optional filter for read/unread)
     */
    @Get('/user/:userId')
    @OpenAPI({ summary: "Get all notifications for a user", parameters: [{ name: "isRead", in: "query", type: "boolean" }] })
    async getUserNotifications(
      @Param('userId') userId: string,
      @QueryParam('isRead') isRead?: boolean
    ): Promise<Notification[]> {
      return await notificationService.getUserNotifications(userId, isRead);
    }
  
    /**
     * Get a specific notification by ID
     */
    @Get('/:id')
    @OpenAPI({ summary: "Get a notification by ID" })
    async getNotificationById(@Param('id') id: number): Promise<Notification> {
      return await notificationService.getNotificationById(id);
    }
  
    /**
     * Update a notification (e.g., mark as read)
     */
    @Put('/:id')
    @UseBefore(validationMiddleware(UpdateNotificationDto, 'body'))
    @OpenAPI({ summary: "Update a notification" })
    async updateNotification(@Param('id') id: number, @Body() dto: UpdateNotificationDto): Promise<Notification> {
      return await notificationService.updateNotification(id, dto);
    }
  
    /**
     * Mark a notification as read
     */
    @Put('/:id/read')
    @OpenAPI({ summary: "Mark a notification as read" })
    async markAsRead(@Param('id') id: number): Promise<Notification> {
      return await notificationService.markAsRead(id);
    }
  
    /**
     * Mark all notifications as read for a user
     */
    @Put('/user/:userId/read')
    @OpenAPI({ summary: "Mark all notifications as read for a user" })
    async markAllAsRead(@Param('userId') userId: string): Promise<number> {
      return await notificationService.markAllAsRead(userId);
    }
  
    /**
     * Delete a specific notification by ID
     */
    @Delete('/:id')
    @OpenAPI({ summary: "Delete a notification" })
    async deleteNotification(@Param('id') id: number): Promise<boolean> {
      return await notificationService.deleteNotification(id);
    }
  
    /**
     * Delete all notifications for a user
     */
    @Delete('/user/:userId')
    @OpenAPI({ summary: "Delete all notifications for a user" })
    async deleteUserNotifications(@Param('userId') userId: string): Promise<number> {
      return await notificationService.deleteUserNotifications(userId);
    }
  
    /**
     * Delete only read notifications for a user
     */
    @Delete('/user/:userId/read')
    @OpenAPI({ summary: "Delete only read notifications for a user" })
    async deleteReadNotifications(@Param('userId') userId: string): Promise<number> {
      return await notificationService.deleteUserNotifications(userId, true);
    }
  }
  
  export default NotificationController;
  