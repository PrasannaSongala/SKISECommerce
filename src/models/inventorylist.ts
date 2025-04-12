// src/models/inventorylist.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import BrandList from './brandlist';
import CategoryTypes from './categorytypes';
import Location from './location';

class InventoryList extends Model {
  declare id: number;
  declare name: string;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare brandId: number | null;
  declare categoryId: number | null;
  declare locationId: number | null;
}

InventoryList.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  brandId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: BrandList,
      key: 'id',
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: CategoryTypes,
      key: 'id',
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Location,
      key: 'id',
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  },
}, {
  sequelize: SequelizeConnection.getSequelize(),
  tableName: 'inventorylist',
  freezeTableName: true,
  timestamps: true,
});

InventoryList.belongsTo(BrandList, { foreignKey: 'brandId', as: 'brand' });
InventoryList.belongsTo(CategoryTypes, { foreignKey: 'categoryId', as: 'category' });
InventoryList.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

export default InventoryList;
