//src/models/homepage_assets.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';

class HomepageAsset extends Model {
  id!: number;
  section_name!: string | null;
  image_url!: string | null;
  title!: string | null;
  description!: string | null;
  sort_order!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

HomepageAsset.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    section_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    image_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'HomepageAsset',
    tableName: 'homepage_assets',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
  }
);


export default HomepageAsset;
