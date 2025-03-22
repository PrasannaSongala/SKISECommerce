//src/models/notifications.ts

import { Model, DataTypes, Optional } from "sequelize";
import { SequelizeConnection } from "./sequelize";
import User from "./user";
import Order from "./OrderList";

// Define attributes for the Notifications model
interface NotificationAttributes {
  id: number;
  userId: string; // UUID (CHAR(36)) from User
  orderId?: number | null;
  type: "OrderUpdate" | "CancellationRequest" | "CancellationApproved" | "CancellationRejected" | "Payment" | "General";
  message: string;
  isRead: boolean;
  createdAt: Date;
}

// Define optional fields when creating a new notification
interface NotificationCreationAttributes extends Optional<NotificationAttributes, "id" | "orderId" | "isRead" | "createdAt"> {}

class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  declare id: number;
  declare userId: string;
  declare orderId: number | null;
  declare type: "OrderUpdate" | "CancellationRequest" | "CancellationApproved" | "CancellationRejected" | "Payment" | "General";
  declare message: string;
  declare isRead: boolean;
  declare createdAt: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.CHAR(36), // UUID from User model
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE", // If user is deleted, remove notifications
    },
    orderId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: Order,
        key: "id",
      },
      onDelete: "SET NULL", // If order is deleted, set orderId to NULL
    },
    type: {
      type: DataTypes.ENUM("OrderUpdate", "CancellationRequest", "CancellationApproved", "CancellationRejected", "Payment", "General"),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false, // Default unread
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW, // Auto-generate timestamp
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    tableName: "notifications",
    timestamps: true,
    createdAt: true,
    updatedAt: false, // Disable updatedAt
    freezeTableName: true,
  }
);

// Define Associations
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });
Notification.belongsTo(Order, { foreignKey: "orderId", as: "order" });

User.hasMany(Notification, { foreignKey: "userId", as: "notifications" });
Order.hasMany(Notification, { foreignKey: "orderId", as: "notifications" });

export default Notification;
