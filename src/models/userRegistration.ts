//src/models/userRegistration.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';

class UserRegistration extends Model {
  id!: number;
  mobileNumber!: string | null;
  otp!: string | null;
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
      type: DataTypes.STRING(6), // Changed to string to avoid leading zero truncation
      allowNull: true,
      validate: {
        isNumeric: true,
        len: [6, 6], // Ensure OTP is exactly 6 digits
      },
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
        max: 5, // Optional: Limit OTP retry attempts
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
    },
  }
);

export default UserRegistration;
