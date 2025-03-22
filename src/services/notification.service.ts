import { Service } from "typedi";
import notificationsRepository from "../repositories/notifications.repository";
import { HttpException } from "../exceptions/HttpException";
import { AutoMapperManager } from "../mapper-profiles/mapper";
import { CreateNotificationDto, UpdateNotificationDto } from "../dtos/notifications.dto";
import Notification from "../models/notifications";

@Service()
class NotificationService {
  private autoMapper: AutoMapperManager;
  private mapper;

  constructor() {
    this.autoMapper = new AutoMapperManager();
    this.mapper = this.autoMapper.mapper;
  }

  /**
   * Create a new notification
   * @param dto - Notification Data Transfer Object
   */
  async createNotification(dto: CreateNotificationDto): Promise<Notification> {
    try {
      const notificationEntity = this.mapper.map(dto, CreateNotificationDto, Notification);
      return await notificationsRepository.createNotification(notificationEntity);
    } catch (error) {
      console.error("Error creating notification:", error);
      throw new HttpException(500, "Error creating notification");
    }
  }
  

  /**
   * Get all notifications for a user
   * @param userId - User ID
   * @param isRead - Optional filter for read/unread notifications
   */
  async getUserNotifications(userId: string, isRead?: boolean): Promise<Notification[]> {
    try {
      return await notificationsRepository.getNotificationsByUserId(userId, isRead);
    } catch (error) {
      throw new HttpException(500, "Error fetching notifications");
    }
  }

  /**
   * Get a single notification by ID
   * @param id - Notification ID
   */
  async getNotificationById(id: number): Promise<Notification> {
    try {
      const notification = await notificationsRepository.getNotificationById(id);
      if (!notification) throw new HttpException(404, "Notification not found");
      return notification;
    } catch (error) {
      throw new HttpException(500, "Error fetching notification");
    }
  }

  /**
   * Update a notification (e.g., mark as read)
   * @param id - Notification ID
   * @param dto - Update DTO
   */
  async updateNotification(id: number, dto: UpdateNotificationDto): Promise<Notification> {
    try {
      await this.getNotificationById(id); // Ensure the notification exists
  
      const updatedNotification = await notificationsRepository.updateNotification(id, dto);
  
      // Ensure the repository actually returns a Notification object
      if (!updatedNotification) throw new HttpException(400, "Update failed");
  
      return updatedNotification;
    } catch (error) {
      throw new HttpException(500, "Error updating notification");
    }
  }
  

  /**
   * Mark a notification as read
   * @param id - Notification ID
   */
  async markAsRead(id: number): Promise<Notification> {
    return this.updateNotification(id, { isRead: true });
  }

  /**
   * Mark all notifications as read for a user
   * @param userId - User ID
   */
  async markAllAsRead(userId: string): Promise<number> {
    try {
      return await notificationsRepository.markAllAsRead(userId);
    } catch (error) {
      throw new HttpException(500, "Error marking notifications as read");
    }
  }

  /**
   * Delete a notification
   * @param id - Notification ID
   */
  async deleteNotification(id: number): Promise<boolean> {
    try {
      const deletedCount = await notificationsRepository.deleteNotification(id);
      if (deletedCount === 0) throw new HttpException(404, "Notification not found");
      return true;
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw new HttpException(500, "Error deleting notification");
    }
  }
  

  /**
   * Delete all notifications for a user
   * @param userId - User ID
   * @param onlyRead - If true, deletes only read notifications
   */
  async deleteUserNotifications(userId: string, onlyRead = false): Promise<number> {
    try {
      return await notificationsRepository.deleteUserNotifications(userId, onlyRead);
    } catch (error) {
      throw new HttpException(500, "Error deleting notifications");
    }
  }
}

export default new NotificationService();
