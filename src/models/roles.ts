// src/models/roles.ts

import { DataTypes, Model } from 'sequelize';
import { SequelizeConnection } from './sequelize';

class Role extends Model {
  public id!: number;
  public name!: string;
  public description!: string | null;
}

Role.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    tableName: 'roles',
    timestamps: false, 
  }
);

export default Role;
