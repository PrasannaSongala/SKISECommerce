import { DataTypes, Model } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import Role from './roles'; 

class User extends Model {
  public id!: string; // char(36)
  public mobileNumber!: string | null;
  public fullName!: string | null;
  public roleId!: number | null;
  public isMobileConfirmed!: boolean | null;
  public isDeleted!: boolean | null;
  public createdBy!: string | null;
  public updatedBy!: string | null;
  public deletedBy!: string | null;
  public createdAt!: Date;
  public updatedAt!: Date;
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
