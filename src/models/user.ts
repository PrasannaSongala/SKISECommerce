//src/models/user.ts

import { DataTypes, Model } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import Role from './roles'; 

class User extends Model {
  declare id: string;
  declare mobileNumber: string | null;
  declare fullName: string | null;
  declare roleId: number | null;
  declare isMobileConfirmed: boolean | null;
  declare isDeleted: boolean | null;
  declare createdBy: string | null;
  declare updatedBy: string | null;
  declare deletedBy: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}


User.init(
  {
    id: {
      type: DataTypes.CHAR(36),
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,  // Auto-generate UUID on create
    },
   mobileNumber: {
  type: DataTypes.STRING(10),
  allowNull: true,
  unique: true, // ✅ Add this
  defaultValue: '0',
},

    fullName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: '0',
    },
    roleId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Role,
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    isMobileConfirmed: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    createdBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: '0',
    },
    updatedBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: '0',
    },
    deletedBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: '0',
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    tableName: 'user',
    timestamps: true,  
  }
);

// Associations
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
Role.hasMany(User, { foreignKey: 'roleId', as: 'users' });

export default User;
