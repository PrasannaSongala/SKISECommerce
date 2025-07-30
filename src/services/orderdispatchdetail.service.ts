// src/services/orderdispatchdetail.service.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import { OrderDispatchDetailRepository } from '../repositories/orderdispatchdetail.repository';
import OrderDispatchDetail from '../models/orderdispatchdetail';
import {
  CreateOrderDispatchDetailDto,
  UpdateOrderDispatchDetailDto,
  OrderDispatchDetailResponseDto,
  UpdateAdditionalCostsDto,
  MarkDeliveredDto
} from '@/dtos/orderdispatchdetail.dto';

@Service()
export class OrderDispatchDetailService {
  constructor(
    private readonly orderDispatchDetailRepository: OrderDispatchDetailRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  /**
   * Retrieve all dispatch trucks. Filters by orderId if provided.
   */
  public async getAllOrderDispatchDetails(orderId?: number): Promise<OrderDispatchDetailResponseDto[]> {
    try {
      const orderDispatchDetails = await this.orderDispatchDetailRepository.getAllOrderDispatchDetails(orderId);
      return orderDispatchDetails.map(detail =>
        this.autoMapper.mapper.map(detail, OrderDispatchDetail, OrderDispatchDetailResponseDto)
      );
    } catch (error) {
      throw new HttpException(500, `Error retrieving order dispatch details: ${error.message}`);
    }
  }

  /**
   * Get dispatch truck by ID.
   */
  public async getOrderDispatchDetailById(orderDispatchId: number): Promise<OrderDispatchDetailResponseDto> {
    try {
      const detail = await this.orderDispatchDetailRepository.getOrderDispatchDetailById(orderDispatchId);
      return this.autoMapper.mapper.map(detail, OrderDispatchDetail, OrderDispatchDetailResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error retrieving order dispatch detail: ${error.message}`);
    }
  }

  /**
   * Create new dispatch truck.
   */
  public async createOrderDispatchDetail(createDto: CreateOrderDispatchDetailDto): Promise<OrderDispatchDetailResponseDto> {
    try {
      const created = await this.orderDispatchDetailRepository.createOrderDispatchDetail(createDto);
      return this.autoMapper.mapper.map(created, OrderDispatchDetail, OrderDispatchDetailResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error creating order dispatch detail: ${error.message}`);
    }
  }

  /**
   * Edit dispatch truck details (vehicle, invoice, etc.)
   */
  public async updateOrderDispatchDetailById(orderDispatchId: number, updateDto: UpdateOrderDispatchDetailDto): Promise<OrderDispatchDetailResponseDto> {
    try {
      const updated = await this.orderDispatchDetailRepository.updateOrderDispatchDetailById(orderDispatchId, updateDto);
      return this.autoMapper.mapper.map(updated, OrderDispatchDetail, OrderDispatchDetailResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error updating order dispatch detail: ${error.message}`);
    }
  }

  /**
   * Update truck-level costs like transport, loading/unloading, tax.
   */
  public async updateAdditionalCosts(orderDispatchId: number, costDto: UpdateAdditionalCostsDto): Promise<OrderDispatchDetailResponseDto> {
    try {
      const updated = await this.orderDispatchDetailRepository.updateAdditionalCosts(orderDispatchId, costDto);
      return this.autoMapper.mapper.map(updated, OrderDispatchDetail, OrderDispatchDetailResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error updating additional costs: ${error.message}`);
    }
  }

  /**
   * Mark truck as delivered and update delivery info (receiver, comments).
   */
  public async markAsDelivered(orderDispatchId: number, markDto: MarkDeliveredDto): Promise<OrderDispatchDetailResponseDto> {
    try {
      const updated = await this.orderDispatchDetailRepository.markAsDelivered(orderDispatchId, markDto);
      return this.autoMapper.mapper.map(updated, OrderDispatchDetail, OrderDispatchDetailResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error marking dispatch as delivered: ${error.message}`);
    }
  }

  /**
   * Delete a dispatch truck only if status is "New".
   */
  public async deleteOrderDispatchDetailById(orderDispatchId: number): Promise<{ message: string }> {
    try {
      return await this.orderDispatchDetailRepository.deleteOrderDispatchDetailById(orderDispatchId);
    } catch (error) {
      throw new HttpException(500, `Error deleting dispatch detail: ${error.message}`);
    }
  }


/**
 * Mark a truck as out for delivery (invoice required).
 */
public async markAsOutForDelivery(orderDispatchId: number): Promise<OrderDispatchDetailResponseDto> {
  try {
    const updated = await this.orderDispatchDetailRepository.markAsOutForDelivery(orderDispatchId);
    return this.autoMapper.mapper.map(updated, OrderDispatchDetail, OrderDispatchDetailResponseDto);
  } catch (error) {
    throw new HttpException(500, `Error marking as out for delivery: ${error.message}`);
  }
}

}
