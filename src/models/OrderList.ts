// src/models/OrderList.ts

import {
  Model,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { SequelizeConnection } from './sequelize';
import User from './user';
import Locations from './location';

class OrderList extends Model<
  InferAttributes<OrderList>,
  InferCreationAttributes<OrderList>
> {
  declare id: CreationOptional<number>;
  declare baseOrderId: number | null;
  declare orderStatus: string | null;
  declare productCost: number | null;
  declare transportationCost: number | null;
  declare loadingCost: number | null;
  declare unloadingCost: number | null;
  declare advanceTokenCost: number | null;
  declare cgst: number | null;
  declare sgst: number | null;
  declare igst: number | null;
  declare discount: number | null;
  declare totalCost: number | null;
  declare totalProduct: number | null;
  declare userType: string | null;
  declare gstin: string | null;
  declare pan: string | null;
  declare aadhaar: string | null;
  declare emailId: string | null;
  declare preferredPaymentMethod: string | null;
  declare creditDays: number | null;
  declare billingFullName: string;
  declare billingMobileNumber: string;
  declare billingLine1: string | null;
  declare billingLine2: string | null;
  declare billingPincode: number | null;
  declare billingCity: string | null;
  declare billingState: string | null;
  declare shippingFullName: string;
  declare shippingMobileNumber: string;
  declare shippingLine1: string | null;
  declare shippingLine2: string | null;
  declare shippingPincode: number | null;
  declare shippingCity: string | null;
  declare shippingState: string | null;
  declare orderedAt: Date | null;
  declare orderedUpdatedAt: Date | null;
  declare orderedAgreedAt: Date | null;
  declare paidAt: Date | null;
  declare outForDeliveryAt: Date | null;
  declare deliveredAt: Date | null;
  declare closedAt: Date | null;
  declare salesAgentId: string | null;
  declare isInterStateDelivery: boolean;
  declare orderType: string | null;
  declare interestPercentage: number;
  declare note: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare userId: string | null;
  declare purchaseOrderNumber: string | null;
  declare purchaseOrderDate: Date | null;
  declare paymentStatus: string | null;
  declare orderId: string | null;
  declare locationId: number | null;

  // Non-table fields (used for calculated summaries)
  declare totalSales?: number;
  declare pendingAmount?: number;
}

OrderList.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    baseOrderId: DataTypes.INTEGER,
    orderStatus: {
      type: DataTypes.ENUM(
        'New',
        'Pending',
        'Shipped',
        'Delivered',
        'Cancelled',
        'Approved',
        'PostDelivered',
        'Closed',
        'ReadytoSendQuotation',
        'AdvancePaymentPending',
        'PendingApproval',
        'Approved - DispatchDetailsPending',
        'OutforDelivery',
        'PaymentPending'
      ),
      allowNull: false,
      defaultValue: 'New',
    },
    productCost: DataTypes.DOUBLE,
    transportationCost: DataTypes.DOUBLE,
    loadingCost: DataTypes.DOUBLE,
    unloadingCost: DataTypes.DOUBLE,
    advanceTokenCost: DataTypes.DOUBLE,
    cgst: DataTypes.DOUBLE,
    sgst: DataTypes.DOUBLE,
    igst: DataTypes.DOUBLE,
    discount: DataTypes.DOUBLE,
    totalCost: DataTypes.DOUBLE,
    totalProduct: DataTypes.INTEGER,
    userType: DataTypes.STRING(20),
    gstin: DataTypes.STRING(255),
    pan: DataTypes.STRING(255),
    aadhaar: DataTypes.STRING(255),
    emailId: DataTypes.STRING(255),
    preferredPaymentMethod: DataTypes.STRING(255),
    creditDays: DataTypes.INTEGER,
    billingFullName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '0',
    },
    billingMobileNumber: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '0',
    },
    billingLine1: DataTypes.STRING(255),
    billingLine2: DataTypes.STRING(255),
    billingPincode: DataTypes.INTEGER,
    billingCity: DataTypes.STRING(50),
    billingState: DataTypes.STRING(50),
    shippingFullName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '0',
    },
    shippingMobileNumber: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: '0',
    },
    shippingLine1: DataTypes.STRING(255),
    shippingLine2: DataTypes.STRING(255),
    shippingPincode: DataTypes.INTEGER,
    shippingCity: DataTypes.STRING(50),
    shippingState: DataTypes.STRING(50),
    orderedAt: DataTypes.DATE,
    orderedUpdatedAt: DataTypes.DATE,
    orderedAgreedAt: DataTypes.DATE,
    paidAt: DataTypes.DATE,
    outForDeliveryAt: DataTypes.DATE,
    deliveredAt: DataTypes.DATE,
    closedAt: DataTypes.DATE,
    salesAgentId: DataTypes.STRING(255),
    isInterStateDelivery: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    orderType: {
      type: DataTypes.ENUM('Retail', 'Wholesale'),
    },
    interestPercentage: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    note: DataTypes.STRING(255),
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    userId: {
      type: DataTypes.STRING(36),
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    purchaseOrderNumber: DataTypes.STRING(255),
    purchaseOrderDate: DataTypes.DATE,
    paymentStatus: {
      type: DataTypes.ENUM('Pending', 'Paid', 'Partial', 'Overdue'),
    },
    orderId: {
      type: DataTypes.STRING(255),
      unique: true,
    },
    locationId: {
      type: DataTypes.INTEGER,
      references: { model: Locations, key: 'id' },
      onDelete: 'CASCADE',
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'OrderList',
    tableName: 'orderlist',
    timestamps: true,
    indexes: [
      { fields: ['userId'] },
      { fields: ['orderStatus'] },
      { fields: ['locationId'] },
    ],
  }
);

// Associations
OrderList.belongsTo(User, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
User.hasMany(OrderList, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

OrderList.belongsTo(Locations, {
  foreignKey: 'locationId',
  onDelete: 'CASCADE',
});
Locations.hasMany(OrderList, {
  foreignKey: 'locationId',
  onDelete: 'CASCADE',
});

export default OrderList;
