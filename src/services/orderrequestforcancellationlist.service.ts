// src/services/orderrequestforcancellationlist.service.ts

import { Service } from 'typedi';
import { OrderRequestForCancellationListRepository } from '@/repositories/orderrequestforcancellationlist.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';

import {
  CreateOrderRequestForCancellationDto,
  UpdateOrderRequestForCancellationDto,
  OrderRequestForCancellationResponseDto,
} from '@/dtos/orderrequestforcancellationlist.dto';

import OrderRequestForCancellationList from '@/models/orderrequestforcancellationlist';

type CancellationStatus = 'Requested' | 'Approved' | 'Rejected' | 'Processed';

@Service()
export class OrderRequestForCancellationListService {
  constructor(
    private readonly orderRequestForCancellationListRepository: OrderRequestForCancellationListRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  private mapOrderRequestForCancellationItem(
    orderRequest: OrderRequestForCancellationList
  ): OrderRequestForCancellationResponseDto {
    return this.autoMapper.mapper.map(
      orderRequest,
      OrderRequestForCancellationList,
      OrderRequestForCancellationResponseDto
    );
  }

  private mapOrderRequestList(
    items: OrderRequestForCancellationList[]
  ): OrderRequestForCancellationResponseDto[] {
    return items.map(item => this.mapOrderRequestForCancellationItem(item));
  }

  async findAll(
    orderId?: number,
    active?: boolean,
    status?: string
  ): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
    try {
      const requests = await this.orderRequestForCancellationListRepository.getAllCancellationRequests(
        orderId,
        active,
        status
      );
      return { cancellationRequests: this.mapOrderRequestList(requests) };
    } catch (error) {
      throw new HttpException(500, `Error retrieving cancellation requests: ${error.message}`);
    }
  }

  async getCancellationRequestById(id: number): Promise<OrderRequestForCancellationResponseDto> {
    try {
      const request = await this.orderRequestForCancellationListRepository.getCancellationRequestById(id);
      return this.mapOrderRequestForCancellationItem(request);
    } catch (error) {
      throw new HttpException(500, `Error retrieving cancellation request: ${error.message}`);
    }
  }

  async getCancellationRequestsByLocationId(
    locationId: number
  ): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
    try {
      const requests = await this.orderRequestForCancellationListRepository.getCancellationRequestsByLocationId(locationId);
      return { cancellationRequests: this.mapOrderRequestList(requests) };
    } catch (error) {
      throw new HttpException(500, `Error retrieving requests by location: ${error.message}`);
    }
  }
  

  async createCancellationRequest(
    dto: CreateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      const created = await this.orderRequestForCancellationListRepository.createCancellationRequest(dto);
      return this.mapOrderRequestForCancellationItem(created);
    } catch (error) {
      throw new HttpException(500, `Error creating cancellation request: ${error.message}`);
    }
  }

  async updateCancellationRequestById(
    id: number,
    dto: UpdateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      const updated = await this.orderRequestForCancellationListRepository.updateCancellationRequestById(id, dto);
      return this.mapOrderRequestForCancellationItem(updated);
    } catch (error) {
      throw new HttpException(500, `Error updating cancellation request: ${error.message}`);
    }
  }

  async updateCancellationRequestStatus(
    id: number,
    status: CancellationStatus
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      const updated = await this.orderRequestForCancellationListRepository.updateCancellationRequestStatus(id, status);
      return this.mapOrderRequestForCancellationItem(updated);
    } catch (error) {
      throw new HttpException(500, `Error updating status: ${error.message}`);
    }
  }
  

  async deleteCancellationRequestById(id: number): Promise<{ message: string }> {
    try {
      return await this.orderRequestForCancellationListRepository.deleteCancellationRequestById(id);
    } catch (error) {
      throw new HttpException(500, `Error deleting cancellation request: ${error.message}`);
    }
  }

  async approveCancellationRequest(id: number, orderId: number): Promise<{ message: string }> {
    try {
      await this.orderRequestForCancellationListRepository.approveCancellationRequest(id, orderId);
      return { message: 'Cancellation request approved and order canceled successfully' };
    } catch (error) {
      throw new HttpException(500, `Error approving cancellation request: ${error.message}`);
    }
  }

  async rejectCancellationRequest(id: number): Promise<{ message: string }> {
    try {
      await this.orderRequestForCancellationListRepository.rejectCancellationRequest(id);
      return { message: 'Cancellation request rejected successfully' };
    } catch (error) {
      throw new HttpException(500, `Error rejecting cancellation request: ${error.message}`);
    }
  }


  async getClosedCancellationRequestsByLocationId(
    locationId: number
  ): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
    try {
      const requests = await this.orderRequestForCancellationListRepository.getClosedCancellationRequestsByLocationId(locationId);
      return { cancellationRequests: this.mapOrderRequestList(requests) };
    } catch (error) {
      throw new HttpException(500, `Error retrieving closed requests by location: ${error.message}`);
    }
  }
  
}
