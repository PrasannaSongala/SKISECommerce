//src/models/userRegistration.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';

class UserRegistration extends Model {
  id!: number;
  mobileNumber!: string | null;
  otp!: string | null;
  otpExpiry!: Date | null;
  numberOfOtpSent!: number;
  numberOfOtpTried!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

UserRegistration.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    mobileNumber: {
      type: DataTypes.STRING(15),
      allowNull: true,
      unique: true,
      validate: {
        is: /^\d+$/, // Ensures only numeric values
        len: [10, 15], 
      },
    },
    otp: {
      type: DataTypes.STRING(6), 
      allowNull: true,
      validate: {
        isNumeric: true,
        len: [6, 6], 
      },
    },
    otpExpiry: {
      type: DataTypes.DATE,
      allowNull: true, 
    },
    numberOfOtpSent: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    numberOfOtpTried: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        max: 5, // Limit OTP retry attempts to 5
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'UserRegistration',
    tableName: 'userregistration',
    timestamps: true, 
    hooks: {
      beforeUpdate: (user) => {
        user.updatedAt = new Date();
      },
      beforeCreate: (user) => {
        // Optionally, set OTP expiration (e.g., 10 minutes from now)
        if (user.otp && !user.otpExpiry) {
          user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
        }
      },
    },
  }
);

export default UserRegistration;
