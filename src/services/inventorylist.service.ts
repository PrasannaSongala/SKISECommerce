//src/services/inventorylist.service.ts

import { Service } from 'typedi';
import { InventoryRepository } from '@/repositories/inventorylist.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import {
  InventoryListDto,
  CreateInventoryListDto,
  UpdateInventoryListDto,
  InventoryListResponseDto,
} from '@/dtos/inventorylist.dto';
import InventoryList from '@/models/inventorylist';

@Service()
export class InventoryListService {
  constructor(
    private readonly inventoryRepository: InventoryRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  // Helper function to map model to response DTO
  private mapInventoryItem(inventory: InventoryList): InventoryListResponseDto {
    return this.autoMapper.mapper.map(inventory, InventoryList, InventoryListResponseDto);
  }

  // Get all inventory items (optionally filtered by location)
  async findAll(locationId?: number): Promise<{ inventoryItems: InventoryListResponseDto[] }> {
    try {
      let inventoryItems: InventoryList[];

      if (locationId) {
        inventoryItems = await this.inventoryRepository.getInventoriesByLocation(locationId);
      } else {
        inventoryItems = await this.inventoryRepository.getAllInventories();
      }

      const dtoItems = inventoryItems.map(item => this.mapInventoryItem(item));
      return { inventoryItems: dtoItems };
    } catch (error) {
      throw new HttpException(500, `Error retrieving inventory items: ${error.message}`);
    }
  }

  // Get inventory item by ID
  async getInventoryItemById(inventoryId: number): Promise<InventoryListResponseDto> {
    try {
      const inventoryItem = await this.inventoryRepository.getInventoryById(inventoryId);
      return this.mapInventoryItem(inventoryItem);
    } catch (error) {
      throw new HttpException(500, `Error retrieving inventory item: ${error.message}`);
    }
  }

  // Create new inventory item
  async createInventoryItem(createDto: CreateInventoryListDto): Promise<InventoryListResponseDto> {
    try {
      const newItem = await this.inventoryRepository.createInventory(createDto);
      return this.mapInventoryItem(newItem);
    } catch (error) {
      throw new HttpException(500, `Error creating inventory item: ${error.message}`);
    }
  }

  // Update inventory item by ID
  async updateInventoryItemById(
    inventoryId: number,
    updateDto: UpdateInventoryListDto
  ): Promise<InventoryListResponseDto> {
    try {
      const updatedItem = await this.inventoryRepository.updateInventoryById(inventoryId, updateDto);
      return this.mapInventoryItem(updatedItem);
    } catch (error) {
      throw new HttpException(500, `Error updating inventory item: ${error.message}`);
    }
  }

  // Delete inventory item by ID
  async deleteInventoryItemById(inventoryId: number): Promise<{ message: string }> {
    try {
      return await this.inventoryRepository.deleteInventoryById(inventoryId);
    } catch (error) {
      throw new HttpException(500, `Error deleting inventory item: ${error.message}`);
    }
  }

 async addBulkInventory(payload: {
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
}): Promise<{ inventoryItems: InventoryListResponseDto[] }> {
  try {
    // 🛠 Call repository logic
    const createdInventories = await this.inventoryRepository.addBulkInventory(payload);

    // 🎯 Map to DTOs
    const dtoItems: InventoryListResponseDto[] = createdInventories.map(item =>
      this.autoMapper.mapper.map(item, InventoryList, InventoryListResponseDto)
    );

    return { inventoryItems: dtoItems };
  } catch (error: any) {
    console.error("Error in addBulkInventory service:", error);
    throw new HttpException(500, `Error adding bulk inventory: ${error.message}`);
  }
}


}
