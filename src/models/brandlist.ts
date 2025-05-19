//src/models/brandlist.ts

import { Model, DataTypes } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import Location from './location'; 

class BrandList extends Model {
  declare id: number;
  declare name: string;
  declare link: string | null;
  declare type: string | null;
  declare isDisabled: boolean;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare locationId: number | null;
}

BrandList.init({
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
  link: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  type: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  isDisabled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Location,
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  },
}, {
  timestamps: true,
  sequelize: SequelizeConnection.getSequelize(),
  freezeTableName: true,
  tableName: 'brandlist',
});

// Define the association
BrandList.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

export default BrandList;
