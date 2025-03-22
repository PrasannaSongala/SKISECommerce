//src/repositories/notifications.repository.ts

import { Service } from "typedi";
import { HttpException } from "../exceptions/HttpException";
import Notification from "../models/notifications";
import { CreateNotificationDto, UpdateNotificationDto } from "../dtos/notifications.dto";

@Service()
class NotificationRepository {
  // Create a new notification
  async createNotification(dto: CreateNotificationDto): Promise<Notification> {
    try {
      return await Notification.create(dto);
    } catch (error) {
      throw new HttpException(500, "Error creating notification");
    }
  }

  // Get a notification by ID
  async getNotificationById(id: number): Promise<Notification | null> {
    try {
      return await Notification.findByPk(id);
    } catch (error) {
      throw new HttpException(500, "Error fetching notification");
    }
  }

  // Get all notifications for a user (optional: filter unread/read)
  async getNotificationsByUserId(userId: string, isRead?: boolean): Promise<Notification[]> {
    try {
      const whereClause: any = { userId };
      if (isRead !== undefined) whereClause.isRead = isRead;

      return await Notification.findAll({ where: whereClause, order: [["createdAt", "DESC"]] });
    } catch (error) {
      throw new HttpException(500, "Error fetching notifications");
    }
  }

  // Update a notification (e.g., mark as read)
  async updateNotification(id: number, dto: UpdateNotificationDto): Promise<Notification | null> {
    try {
      const notification = await Notification.findByPk(id);
      if (!notification) throw new HttpException(404, "Notification not found");

      await notification.update(dto);
      return notification;
    } catch (error) {
      throw new HttpException(500, "Error updating notification");
    }
  }

  // Mark all notifications as read for a user
  async markAllAsRead(userId: string): Promise<number> {
    try {
      const [affectedCount] = await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
      return affectedCount;
    } catch (error) {
      throw new HttpException(500, "Error marking notifications as read");
    }
  }

  // Delete a notification by ID
  async deleteNotification(id: number): Promise<number> {
    try {
      return await Notification.destroy({ where: { id } });
    } catch (error) {
      throw new HttpException(500, "Error deleting notification");
    }
  }

  // Delete all notifications for a user (optional: only read notifications)
  async deleteUserNotifications(userId: string, onlyRead = false): Promise<number> {
    try {
      const whereClause: any = { userId };
      if (onlyRead) whereClause.isRead = true;

      return await Notification.destroy({ where: whereClause });
    } catch (error) {
      throw new HttpException(500, "Error deleting user notifications");
    }
  }
}

export default new NotificationRepository();
