//src/models/userLogin.ts

import { Model, DataTypes, Optional } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import User from './user'; 

// Defining the attributes that are required for UserLogin model
interface UserLoginAttributes {
  userName: string;
  password: string;
  salt: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

// Defining the creation attributes that are optional (used when creating a new record)
interface UserLoginCreationAttributes extends Optional<UserLoginAttributes, 'createdAt' | 'updatedAt'> {}

class UserLogin extends Model<UserLoginAttributes, UserLoginCreationAttributes> implements UserLoginAttributes {
  userName!: string;
  password!: string;
  salt!: string;
  createdAt!: Date;
  updatedAt!: Date;
  userId!: string;
}

UserLogin.init(
  {
    userId: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
    },
    userName: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(128),
      allowNull: false, 
    },
    salt: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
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
