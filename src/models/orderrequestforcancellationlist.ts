// src/models/orderrequestforcancellationlist.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import OrderList from './OrderList';
import Location from './location'; 

class OrderRequestForCancellationList extends Model {
  id!: number;
  reason?: string | null;
  active?: boolean | null;
  rejected?: boolean | null;
  status?: 'Requested' | 'Approved' | 'Rejected' | 'Processed';
  createdAt!: Date;
  updatedAt!: Date;
  orderId?: number | null;
  locationId!: number;
  isDeleted?: boolean | null;
}

OrderRequestForCancellationList.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    reason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },
    rejected: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },    
    status: {
      type: DataTypes.ENUM('Requested', 'Approved', 'Rejected', 'Processed'),
      allowNull: true,
      defaultValue: 'Requested',
    },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: OrderList,
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Location,
        key: 'id',
      },
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'OrderRequestForCancellationList',
    tableName: 'orderrequestforcancellationlist',
    timestamps: true,
    indexes: [
      { fields: ['orderId'] },
      { fields: ['locationId'] },
      { fields: ['active'] },
      { fields: ['rejected'] },
      { fields: ['orderId', 'active'] },
    ],
  }
);

// Associations
OrderRequestForCancellationList.belongsTo(OrderList, {
  foreignKey: 'orderId',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

OrderList.hasMany(OrderRequestForCancellationList, {
  foreignKey: 'orderId',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

OrderRequestForCancellationList.belongsTo(Location, {
  foreignKey: 'locationId',
});

Location.hasMany(OrderRequestForCancellationList, {
  foreignKey: 'locationId',
});

export default OrderRequestForCancellationList;
