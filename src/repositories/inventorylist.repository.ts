//src/repositories/inventorylist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import { Op } from 'sequelize';
import InventoryList from '@/models/inventorylist';
import BrandList from '@/models/brandlist';
import CategoryTypes from '@/models/categorytypes';
import Location from '@/models/location';
import ProductList from '@/models/productlist';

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

  // Add bulk inventory
public async addBulkInventory(payload: {
  sellerId: number;
  invoiceId: string;
  purchaseDate: Date;
  vehicleNumber: string;
  inventoryList: { productId: number; quantity: number; baseCost: number }[];
  transportationCost?: number;
  loadingCost?: number;
  unloadingCost?: number;
  tax?: number;
  otherCosts?: number;
}): Promise<InventoryList[]> {
  const {
    sellerId,
    invoiceId,
    purchaseDate,
    vehicleNumber,
    inventoryList,
    transportationCost = 0,
    loadingCost = 0,
    unloadingCost = 0,
    tax = 0,
    otherCosts = 0
  } = payload;

  try {
    const totalQty = inventoryList.reduce((sum, item) => sum + item.quantity, 0);
    const totalExtraCost = transportationCost + loadingCost + unloadingCost + tax + otherCosts;

    if (totalQty === 0) {
      throw new HttpException(400, 'Total quantity cannot be zero');
    }

    const inventoriesToCreate = [];

    for (const item of inventoryList) {
  const product = await ProductList.findByPk(item.productId);

  console.log('Checking product ID:', item.productId);
  console.log('Fetched product:', product);

if (!product) {
  throw new HttpException(400, `Product with ID ${item.productId} not found`);
}
const productData = product.get({ plain: true });

if (!productData.name) {
  throw new HttpException(400, `Product with ID ${item.productId} has no name`);
}

const quantityShare = item.quantity / totalQty;
const extraCostShare = quantityShare * totalExtraCost;
const totalCost = item.baseCost + (extraCostShare / item.quantity);

inventoriesToCreate.push({
  name: productData.name,
  quantity: item.quantity,
  cost: totalCost,
  sellerId,
  invoiceId,
  purchaseDate,
  vehicleNumber,
  transportationCost: quantityShare * transportationCost,
  loadingCost: quantityShare * loadingCost,
  unloadingCost: quantityShare * unloadingCost,
  tax: quantityShare * tax,
  otherCosts: quantityShare * otherCosts,
  brandId: productData.brandId ?? null,
  categoryId: productData.categoryId ?? null,
  locationId: productData.locationId ?? null,
  createdAt: new Date(),
  updatedAt: new Date()
});

}

    const createdInventories = await InventoryList.bulkCreate(inventoriesToCreate);
    return createdInventories;
  } catch (error: any) {
    throw new HttpException(500, `Error adding bulk inventory: ${error.message}`);
  }
}

}
