// src/models/userLogin.ts

import { Model, DataTypes, Optional } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import User from './user';

// Defining the attributes for the UserLogin model
interface UserLoginAttributes {
  userName: string;
  password: string;
  salt: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

// Defining optional attributes for creation
interface UserLoginCreationAttributes
  extends Optional<UserLoginAttributes, 'createdAt' | 'updatedAt'> {}

class UserLogin
  extends Model<UserLoginAttributes, UserLoginCreationAttributes>
  implements UserLoginAttributes {
  declare userName: string;
  declare password: string;
  declare salt: string;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare userId: string;
}

UserLogin.init(
  {
    userName: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      primaryKey: true, // ✅ THIS IS KEY
    },
    password: {
      type: DataTypes.STRING(128),
      allowNull: false,
    },
    salt: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true, // ✅ not the PK
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'UserLogin',
    tableName: 'userlogin',
    timestamps: true,
  }
);


// Define Associations
UserLogin.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(UserLogin, { foreignKey: 'userId' });

export default UserLogin;
