//src/models/userRegistration.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';

class UserRegistration extends Model {
  declare id: number;
  declare mobileNumber: string | null;
  declare otp: string | null;
  declare otpExpiry: Date | null;
  declare numberOfOtpSent: number;
  declare numberOfOtpTried: number;
  declare createdAt: Date;
  declare updatedAt: Date;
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
        isNumeric: true, //  only numeric values
        len: [10, 15], //  length is between 10 and 15
      },
    },
    otp: {
      type: DataTypes.STRING(6),
      allowNull: true,
      validate: {
        len: [6, 6], //  exactly 6 characters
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
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'UserRegistration',
    tableName: 'userregistration',
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

export default UserRegistration;
 