//src/controllers/inventorylist.controller.ts

import {
  JsonController,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseBefore,
  QueryParam,
} from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { InventoryListService } from '@/services/inventorylist.service';
import {
  CreateInventoryListDto,
  UpdateInventoryListDto,
  InventoryListResponseDto,
} from '@/dtos/inventorylist.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';
import { AddBulkInventoryDto } from '@/dtos/inventorylist.dto';

@Service()
@JsonController('/inventorylist')
export class InventoryListController {
  constructor(private readonly inventoryListService: InventoryListService) {}

  // Get all inventory items with optional locationId filter
  @Get('')
  @OpenAPI({
    summary: 'Get all inventory items',
    description: 'Returns a list of all inventory items, optionally filtered by location ID',
  })
  async getAllInventoryItems(
    @QueryParam('locationId') locationId?: number
  ): Promise<{ inventoryItems: InventoryListResponseDto[] }> {
    try {
      return await this.inventoryListService.findAll(locationId);
    } catch (error) {
      console.error('Error in getAllInventoryItems controller:', error);
      throw new HttpException(500, `Error retrieving inventory items: ${error.message}`);
    }
  }

  // Get a specific inventory item by ID
  @Get('/:id')
  @OpenAPI({
    summary: 'Get inventory item by ID',
    description: 'Fetches a specific inventory item using its ID',
  })
  async getInventoryItemById(@Param('id') id: number): Promise<InventoryListResponseDto> {
    try {
      return await this.inventoryListService.getInventoryItemById(id);
    } catch (error) {
      console.error(`Error in getInventoryItemById for ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Inventory item with ID ${id} not found`);
      }
      throw new HttpException(500, `Error retrieving inventory item: ${error.message}`);
    }
  }

  // Create a new inventory item
  @Post('')
  @OpenAPI({
    summary: 'Create new inventory item',
    description: 'Creates and returns the new inventory item',
  })
  @UseBefore(validationMiddleware(CreateInventoryListDto))
  async createInventoryItem(
    @Body() createDto: CreateInventoryListDto
  ): Promise<InventoryListResponseDto> {
    try {
      return await this.inventoryListService.createInventoryItem(createDto);
    } catch (error) {
      console.error('Error in createInventoryItem controller:', error);
      throw new HttpException(500, `Error creating inventory item: ${error.message}`);
    }
  }

  // Update an inventory item by ID
  @Put('/:id')
  @OpenAPI({
    summary: 'Update inventory item',
    description: 'Updates a specific inventory item based on its ID',
  })
  @UseBefore(validationMiddleware(UpdateInventoryListDto))
  async updateInventoryItemById(
    @Param('id') id: number,
    @Body() updateDto: UpdateInventoryListDto
  ): Promise<InventoryListResponseDto> {
    try {
      return await this.inventoryListService.updateInventoryItemById(id, updateDto);
    } catch (error) {
      console.error(`Error in updateInventoryItemById for ID ${id}:`, error);
      throw new HttpException(500, `Error updating inventory item: ${error.message}`);
    }
  }

  // Delete an inventory item by ID
  @Delete('/:id')
  @OpenAPI({
    summary: 'Delete inventory item',
    description: 'Deletes an inventory item based on its ID',
  })
  async deleteInventoryItemById(@Param('id') id: number): Promise<{ message: string }> {
    try {
      return await this.inventoryListService.deleteInventoryItemById(id);
    } catch (error) {
      console.error(`Error in deleteInventoryItemById for ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Inventory item with ID ${id} not found or already deleted`);
      }
      throw new HttpException(500, `Error deleting inventory item: ${error.message}`);
    }
  }

 @Post('/bulk')
@OpenAPI({
  summary: 'Add bulk inventory items',
  description: 'Adds multiple inventory items in one transaction with cost allocation.',
})
async addBulkInventory(
  @Body() bulkDto: AddBulkInventoryDto
): Promise<{ inventoryItems: InventoryListResponseDto[] }> {
  try {
    const result = await this.inventoryListService.addBulkInventory(bulkDto);
    return result;
  } catch (error: any) {
    console.error('Error in addBulkInventory controller:', error);
    throw new HttpException(500, `Error adding bulk inventory: ${error.message}`);
  }
}


}
