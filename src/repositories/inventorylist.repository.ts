//src/repositories/inventorylist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import { Op } from 'sequelize';
import InventoryList from '@/models/inventorylist';
import BrandList from '@/models/brandlist';
import CategoryTypes from '@/models/categorytypes';
import Location from '@/models/location';

@Service()
export class InventoryRepository {
  // Get all inventories (no pagination)
  public async getAllInventories(): Promise<InventoryList[]> {
    try {
      const inventories = await InventoryList.findAll({
        include: [
          { model: BrandList, as: 'brand' },
          { model: CategoryTypes, as: 'category' },
          { model: Location, as: 'location' }
        ]
      });

      return inventories;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving inventories: ${error.message}`);
    }
  }

  // Get inventory by ID
  public async getInventoryById(id: number): Promise<InventoryList> {
    try {
      const inventory = await InventoryList.findByPk(id, {
        include: [
          { model: BrandList, as: 'brand' },
          { model: CategoryTypes, as: 'category' },
          { model: Location, as: 'location' }
        ]
      });

      if (!inventory) {
        throw new HttpException(404, `Inventory with ID ${id} not found`);
      }

      return inventory;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving inventory with ID ${id}: ${error.message}`);
    }
  }

  // Create new inventory
  public async createInventory(data: any): Promise<InventoryList> {
    try {
      const inventory = await InventoryList.create(data);
      return inventory;
    } catch (error: any) {
      throw new HttpException(500, `Error creating inventory: ${error.message}`);
    }
  }

  // Update inventory by ID
  public async updateInventoryById(id: number, data: any): Promise<InventoryList> {
    try {
      const inventory = await this.getInventoryById(id);
      return await inventory.update(data);
    } catch (error: any) {
      throw new HttpException(500, `Error updating inventory with ID ${id}: ${error.message}`);
    }
  }

  // Delete inventory by ID
  public async deleteInventoryById(id: number): Promise<{ message: string }> {
    try {
      const inventory = await this.getInventoryById(id);
      await inventory.destroy();
      return { message: `Inventory with ID ${id} deleted successfully` };
    } catch (error: any) {
      throw new HttpException(500, `Error deleting inventory with ID ${id}: ${error.message}`);
    }
  }

  // Get inventories by location
  public async getInventoriesByLocation(locationId: number): Promise<InventoryList[]> {
    try {
      const inventories = await InventoryList.findAll({
        where: { locationId: { [Op.eq]: locationId } },
        include: [
          { model: BrandList, as: 'brand' },
          { model: CategoryTypes, as: 'category' },
          { model: Location, as: 'location' }
        ]
      });

      if (!inventories.length) {
        throw new HttpException(404, `No inventories found for location ${locationId}`);
      }

      return inventories;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving inventories for location ${locationId}: ${error.message}`);
    }
  }
}
