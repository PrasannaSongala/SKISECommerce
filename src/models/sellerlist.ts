// src/models/sellerlist.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import Location from './location'; 

class SellerList extends Model {
  id!: number;
  name!: string;
  companyName!: string;
  gstin!: string;
  mobileNumber!: string;
  emailId!: string | null;
  line1!: string | null;
  line2!: string | null;
  pincode!: number | null;
  city!: string | null;
  state!: string | null;
  alternateMobile!: string | null;
  isDisabled!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
  locationId!: number;
}

SellerList.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    companyName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    gstin: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [15, 15],
      },
    },
    mobileNumber: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: {
        len: [10, 10],
      },
    },
    emailId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    line1: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    line2: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    pincode: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    alternateMobile: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    isDisabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Location,
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT', // matches your schema (foreign key not nullable)
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'SellerList',
    tableName: 'sellerlist',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['gstin'],
      },
      {
        fields: ['mobileNumber'],
      },
    ],
  }
);

// Define association
SellerList.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

export default SellerList;
