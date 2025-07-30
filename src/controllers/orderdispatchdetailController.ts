// src/controllers/orderdispatchdetailController.ts

import {
  JsonController,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseBefore,
  QueryParam
} from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { OrderDispatchDetailService } from '@/services/orderdispatchdetail.service';
import {
  CreateOrderDispatchDetailDto,
  UpdateOrderDispatchDetailDto,
  OrderDispatchDetailResponseDto,
  UpdateAdditionalCostsDto,
  MarkDeliveredDto
} from '@/dtos/orderdispatchdetail.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '../exceptions/HttpException';

@Service()
@JsonController('/orderdispatchdetail')
export class OrderDispatchDetailController {
  constructor(private readonly orderDispatchDetailService: OrderDispatchDetailService) {}

  @Get('')
  @OpenAPI({
    summary: 'Get all order dispatch details',
    description: 'Returns a list of all order dispatch details, optionally filtered by order ID'
  })
  async getAllOrderDispatchDetails(
    @QueryParam('orderId', { required: false }) orderId?: number
  ): Promise<OrderDispatchDetailResponseDto[]> {
    try {
      return await this.orderDispatchDetailService.getAllOrderDispatchDetails(orderId);
    } catch (error) {
      console.error('Error in getAllOrderDispatchDetails controller:', error);
      throw new HttpException(500, `Error retrieving order dispatch details: ${error.message}`);
    }
  }

  @Get('/:id')
  @OpenAPI({
    summary: 'Get an order dispatch detail by ID',
    description: 'Returns details of a specific order dispatch detail by its ID'
  })
  async getOrderDispatchDetailById(
    @Param('id') id: number
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.getOrderDispatchDetailById(id);
    } catch (error) {
      console.error(`Error in getOrderDispatchDetailById controller for ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Order dispatch detail with ID ${id} not found`);
      }
      throw new HttpException(500, `Error retrieving dispatch detail: ${error.message}`);
    }
  }

  @Post('')
  @OpenAPI({
    summary: 'Create a new order dispatch detail',
    description: 'Creates a new dispatch truck and returns the created entry'
  })
  @UseBefore(validationMiddleware(CreateOrderDispatchDetailDto))
  async createOrderDispatchDetail(
    @Body() createDto: CreateOrderDispatchDetailDto
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.createOrderDispatchDetail(createDto);
    } catch (error) {
      console.error('Error in createOrderDispatchDetail controller:', error);
      throw new HttpException(500, `Error creating dispatch detail: ${error.message}`);
    }
  }

  @Put('/:id')
  @OpenAPI({
    summary: 'Update dispatch detail by ID',
    description: 'Updates vehicle, invoice, and dispatch information'
  })
  @UseBefore(validationMiddleware(UpdateOrderDispatchDetailDto))
  async updateOrderDispatchDetailById(
    @Param('id') id: number,
    @Body() updateDto: UpdateOrderDispatchDetailDto
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.updateOrderDispatchDetailById(id, updateDto);
    } catch (error) {
      console.error(`Error in updateOrderDispatchDetailById controller for ID ${id}:`, error);
      throw new HttpException(500, `Error updating dispatch detail: ${error.message}`);
    }
  }

  @Put('/:id/additional-costs')
  @OpenAPI({
    summary: 'Update additional costs',
    description: 'Updates transport, loading, tax, and other additional costs'
  })
  @UseBefore(validationMiddleware(UpdateAdditionalCostsDto))
  async updateAdditionalCosts(
    @Param('id') id: number,
    @Body() costDto: UpdateAdditionalCostsDto
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.updateAdditionalCosts(id, costDto);
    } catch (error) {
      console.error(`Error in updateAdditionalCosts controller for ID ${id}:`, error);
      throw new HttpException(500, `Error updating costs: ${error.message}`);
    }
  }

  // ✅ NEW: Mark dispatch as out for delivery
  @Put('/:id/mark-as-out-for-delivery')
  @OpenAPI({
    summary: 'Mark dispatch as Out for Delivery',
    description: 'Marks truck as out for delivery, ensures invoice exists, sets credit date if applicable'
  })
  async markAsOutForDelivery(
    @Param('id') id: number
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.markAsOutForDelivery(id);
    } catch (error) {
      console.error(`Error in markAsOutForDelivery controller for ID ${id}:`, error);
      throw new HttpException(500, `Error marking as out for delivery: ${error.message}`);
    }
  }

  // ✅ UPDATED: Mark as delivered with delivery info
  @Put('/:id/mark-as-delivered')
  @OpenAPI({
    summary: 'Mark dispatch as Delivered',
    description: 'Marks dispatch as delivered and updates receiver info (name, phone, comment)'
  })
  @UseBefore(validationMiddleware(MarkDeliveredDto))
  async markAsDelivered(
    @Param('id') id: number,
    @Body() markDto: MarkDeliveredDto
  ): Promise<OrderDispatchDetailResponseDto> {
    try {
      return await this.orderDispatchDetailService.markAsDelivered(id, markDto);
    } catch (error) {
      console.error(`Error in markAsDelivered controller for ID ${id}:`, error);
      throw new HttpException(500, `Error marking as delivered: ${error.message}`);
    }
  }

  @Delete('/:id')
  @OpenAPI({
    summary: 'Delete a dispatch detail',
    description: 'Deletes a dispatch record only if status is "New"'
  })
  async deleteOrderDispatchDetailById(
    @Param('id') id: number
  ): Promise<{ message: string }> {
    try {
      return await this.orderDispatchDetailService.deleteOrderDispatchDetailById(id);
    } catch (error) {
      console.error(`Error in deleteOrderDispatchDetailById controller for ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Dispatch with ID ${id} not found or already deleted`);
      }
      throw new HttpException(500, `Error deleting dispatch detail: ${error.message}`);
    }
  }

}


