//src/models/contactus.ts

import { Model, DataTypes, Optional } from 'sequelize';
import { SequelizeConnection } from './sequelize';
import Location from './location'; 


// Define fields that are optional for creation
interface ContactUsAttributes {
  id: number;
  name?: string | null;
  email?: string | null;
  message?: string | null;
  status?: string | null;
  note?: string | null;
  createdAt: Date;
  updatedAt: Date;
  locationId?: number | null;
}

type ContactUsCreationAttributes = Optional<ContactUsAttributes, 'id' | 'createdAt' | 'updatedAt'>;

class ContactUs extends Model<ContactUsAttributes, ContactUsCreationAttributes> implements ContactUsAttributes {
  public id!: number;
  public name?: string | null;
  public email?: string | null;
  public message?: string | null;
  public status?: string | null;
  public note?: string | null;
  public createdAt!: Date;
  public updatedAt!: Date;
  public locationId?: number | null;
}

ContactUs.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    message: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isIn: [['new', 'in-progress', 'replied', 'closed', 'resolved', 'pending']],
      },
    },
    note: {
      type: DataTypes.STRING(255),
      allowNull: true,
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
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'locations', // table name
        key: 'id',
      },
    },
  },
  {
    sequelize: SequelizeConnection.getSequelize(),
    modelName: 'ContactUs',
    tableName: 'contactus',
    timestamps: true,
    updatedAt: 'updatedAt',
    createdAt: 'createdAt',
  }
);

ContactUs.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

export default ContactUs;
