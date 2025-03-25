import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import User from './user'; 

class UserLogin extends Model {
  userName!: string;
  password!: string;
  salt!: string;
  createdAt!: Date;
  updatedAt!: Date;
  userId!: string;
}

UserLogin.init(
  {
    userId: {  // ✅ Explicitly setting userId as Primary Key
      type: DataTypes.UUID,
      primaryKey: true, // ✅ THIS FIXES THE ISSUE
      allowNull: false,
    },
    userName: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(128),
      allowNull: true,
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
  }
);

// Define Associations
UserLogin.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(UserLogin, { foreignKey: 'userId' });

export default UserLogin;
