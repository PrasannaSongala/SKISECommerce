// src/services/orderlist.service.ts

import { Service } from 'typedi';
import { OrderRepository } from '@/repositories/orderlist.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import {
  OrderListDto,
  CreateOrderlistDto,
  UpdateOrderlistDto,
  OrderlistResponseDto,
} from '@/dtos/orderlist.dto';
import OrderList from '@/models/OrderList';

@Service()
export class OrderListService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  async findAllByLocation(
  locationId: number,
  filters: any = {}
): Promise<OrderlistResponseDto[]> {
  try {
    const validOrderStatuses = [
  'New', 'Pending', 'Shipped', 'Delivered', 'Cancelled', 'Approved',
  'PostDelivered', 'Closed', 'ReadytoSendQuotation', 'AdvancePaymentPending',
  'PendingApproval', 'DispatchDetailsPending', 'OutforDelivery', 'PaymentPending',
  'RequestforCancellation', 'WaitingtobeClosed'
];
    const validPaymentStatuses = ['paid', 'pending', 'failed'];

    if (filters.orderStatus && !validOrderStatuses.includes(filters.orderStatus)) {
      throw new HttpException(400, 'Invalid order status');
    }
    if (filters.paymentStatus && !validPaymentStatuses.includes(filters.paymentStatus)) {
      throw new HttpException(400, 'Invalid payment status');
    }

    const orders = await this.orderRepository.getAllOrdersByLocationId(locationId, filters);

    return orders.map(order =>
      this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto)
    );
  } catch (error) {
    throw new HttpException(500, `Error retrieving orders: ${error.message}`);
  }
}


  async getOrderById(orderId: number): Promise<OrderlistResponseDto> {
    try {
      const order = await this.orderRepository.getOrderById(orderId);
      if (!order) {
        throw new HttpException(404, `Order with id ${orderId} not found`);
      }
      return this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto);
    } catch (error) {
      throw new HttpException(500, `Error retrieving order: ${error.message}`);
    }
  }

  async createOrder(createOrderDto: CreateOrderlistDto): Promise<{ insertId: number }> {
    try {
      const orderData = {
        ...createOrderDto,
        orderStatus: createOrderDto.orderStatus || 'New',
        isInterStateDelivery: createOrderDto.isInterStateDelivery ?? false,
        interestPercentage: createOrderDto.interestPercentage ?? 0,
      };

      const { insertId } = await this.orderRepository.createOrder(orderData);
      return { insertId };
    } catch (error) {
      throw new HttpException(500, `Error creating order: ${error.message}`);
    }
  }

  async updateOrderById(
    orderId: number,
    updateOrderDto: UpdateOrderlistDto
  ): Promise<OrderlistResponseDto> {
    try {
      if (isNaN(orderId)) {
        throw new HttpException(400, 'ID must be an integer number');
      }

      const updated = await this.orderRepository.updateOrderById(orderId, updateOrderDto);

      if (!updated) {
        throw new HttpException(404, `Order with ID ${orderId} not found`);
      }

      if (updated[0] === 0) {
        throw new HttpException(400, 'No changes were made to the order');
      }

      const latestOrder = await this.orderRepository.getOrderById(orderId);
      return this.autoMapper.mapper.map(latestOrder, OrderList, OrderlistResponseDto);
    } catch (error) {
      console.error('Error updating order:', error);
      throw new HttpException(500, `Error updating order: ${error.message}`);
    }
  }

  async deleteOrderById(orderId: number): Promise<string> {
    try {
      const message = await this.orderRepository.deleteOrderById(orderId);
      return message;
    } catch (error) {
      throw new HttpException(500, `Error deleting order: ${error.message}`);
    }
  }

  async getOrdersByLocationIdAndStatus(
  locationId: number,
  orderStatus: string
): Promise<OrderlistResponseDto[]> {
  try {
    const validOrderStatuses = [
  'New', 'Pending', 'Shipped', 'Delivered', 'Cancelled', 'Approved',
  'PostDelivered', 'Closed', 'ReadytoSendQuotation', 'AdvancePaymentPending',
  'PendingApproval', 'DispatchDetailsPending', 'OutforDelivery', 'PaymentPending',
  'RequestforCancellation', 'WaitingtobeClosed'
];

    if (!validOrderStatuses.includes(orderStatus)) {
      throw new HttpException(400, 'Invalid order status');
    }

    const orders = await this.orderRepository.getOrdersByLocationIdAndStatus(locationId, orderStatus);

    return orders.map(order =>
      this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto)
    );
  } catch (error) {
    throw new HttpException(
      500,
      `Error retrieving orders by locationId and orderStatus: ${error.message}`
    );
  }
}


  /**
 * Returns an object with counts of orders for each dashboard status,
 * matching the dashboard page order summary description.
 * If startDate and endDate are provided, filters orders within that date range.
 * 
 * Keys in the returned object:
 * - totalOrders
 * - newOrders
 * - readyToSendQuotation
 * - advancePaymentPending
 * - pendingApproval
 * - dispatchDetailsPending
 * - outForDelivery
 * - paymentPending
 * - waitingToBeClosed
 * - completed
 * - canceledOrders
 * - requestForCancellation
 */

public async getDashboardOrderSummary(
  locationId: number,
  startDate?: string,
  endDate?: string,
): Promise<Record<string, number>> {
  try {
    // Validate date formats if provided
    if (startDate && isNaN(Date.parse(startDate))) {
      throw new HttpException(400, 'Invalid startDate format');
    }
    if (endDate && isNaN(Date.parse(endDate))) {
      throw new HttpException(400, 'Invalid endDate format');
    }

    // Call repository to get summary counts
    const summary = await this.orderRepository.getDashboardOrderSummary(locationId, startDate, endDate);

    // Return summary with default zeros for missing keys
    return {
      totalOrders: summary.totalOrders || 0,
      newOrders: summary.newOrders || 0,
      readyToSendQuotation: summary.readyToSendQuotation || 0,
      advancePaymentPending: summary.advancePaymentPending || 0,
      pendingApproval: summary.pendingApproval || 0,
      dispatchDetailsPending: summary.dispatchDetailsPending || 0,
      outForDelivery: summary.outForDelivery || 0,
      paymentPending: summary.paymentPending || 0,
      waitingToBeClosed: summary.waitingToBeClosed || 0,
      completed: summary.completed || 0,
      canceledOrders: summary.canceledOrders || 0,
      requestForCancellation: summary.requestForCancellation || 0,
    };
  } catch (error: any) {
    throw new HttpException(500, `Error retrieving dashboard order summary: ${error.message}`);
  }
}

/**
 * Returns sales summary statistics for a given location and optional date range.
 * Includes totalSales and pendingAmount.
 * 
 * @param locationId - Location ID to filter orders
 * @param startDate - Optional start date (ISO string)
 * @param endDate - Optional end date (ISO string)
 * @returns An object with totalSales and pendingAmount numbers
 */
public async getSalesSummary(
  locationId: number,
  startDate?: string,
  endDate?: string
): Promise<{ totalSales: number; pendingAmount: number }> {
  try {
    if (startDate && isNaN(Date.parse(startDate))) {
      throw new HttpException(400, 'Invalid startDate format');
    }
    if (endDate && isNaN(Date.parse(endDate))) {
      throw new HttpException(400, 'Invalid endDate format');
    }

    // Call your repository method (implement this accordingly)
    const summary = await this.orderRepository.getSalesSummary(locationId, startDate, endDate);

    return {
      totalSales: summary.totalSales || 0,
      pendingAmount: summary.pendingAmount || 0,
    };
  } catch (error: any) {
    throw new HttpException(500, `Error retrieving sales summary: ${error.message}`);
  }
}

public async getProfitLossStatistics(
  locationId: number,
  startDate?: string,
  endDate?: string
): Promise<{
  averageSellingPrice: number;
  averageCostPrice: number;
  averageProfit: number;
}> {
  try {
    const result = await this.orderRepository.getProfitLossStatistics(locationId, startDate, endDate);

    return {
      averageSellingPrice: result.avgSellingPrice,
      averageCostPrice: result.avgCostPrice,
      averageProfit: result.avgProfit,
    };
  } catch (error: any) {
    throw new HttpException(500, `Error retrieving profit/loss statistics: ${error.message}`);
  }
}

/**
 * Updates order status actions like "mark as paid" or "approve order".
 * Allowed:
 * - Mark as paid: when order is in New, Approved, PostDelivered status
 * - Approve order: only when order is in New status
 * 
 * @param orderId - ID of the order
 * @param action - Action string: 'markPaid' | 'approve'
 */
public async updateOrderStatusAction(
  orderId: number,
  action: 'markPaid' | 'approve'
): Promise<OrderlistResponseDto> {
  try {
    const order = await this.orderRepository.getOrderById(orderId);
    if (!order) {
      throw new HttpException(404, `Order with id ${orderId} not found`);
    }

    const currentStatus = order.orderStatus?.trim();
    const currentPaymentStatus = order.paymentStatus?.trim();

    if (action === 'markPaid') {
      const allowedStatuses = ['New', 'Approved', 'PostDelivered'];
      if (!currentStatus || !allowedStatuses.includes(currentStatus)) {
        throw new HttpException(400, `Cannot mark payment for order in '${currentStatus}' status`);
      }

      // Optionally skip if already paid
      if (currentPaymentStatus === 'paid') {
        return this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto);
      }

      await this.orderRepository.updateOrderById(orderId, { paymentStatus: 'paid' });
    }

    if (action === 'approve') {
      if (currentStatus !== 'New') {
        throw new HttpException(400, `Only orders with 'New' status can be approved`);
      }

      await this.orderRepository.updateOrderById(orderId, { orderStatus: 'Approved' });
    }

    const updatedOrder = await this.orderRepository.getOrderById(orderId);
    return this.autoMapper.mapper.map(updatedOrder, OrderList, OrderlistResponseDto);

  } catch (error: any) {
    throw new HttpException(500, `Error performing order action: ${error.message}`);
  }
}

/**
 * Retrieves time-series data of sales or pending payments based on time duration and optional filters.
 * 
 * @param options Object containing:
 *  - locationId: number
 *  - type: 'sales' | 'pending'
 *  - timeDuration: 'weekly' | 'monthly' | 'yearly'
 *  - valueType: 'amount' | 'quantity' (only for sales)
 *  - category: optional string (filter for sales)
 *  - orderType: 'allOrders' | 'pastDueDate' (only for pending)
 * @returns An array of { timeLabel, value } representing the time-series graph data
 */
public async getSalesAndPendingSummaryByTime(options: {
    locationId: number;
    type: 'sales' | 'pending';
    timeDuration: 'weekly' | 'monthly' | 'yearly';
    valueType?: 'amount' | 'quantity';        // Only relevant for type 'sales'
    category?: string;                        // Optional category filter (sales only)
    orderType?: 'allOrders' | 'pastDueDate';  // Only relevant for type 'pending'
    startDate?: string;
   endDate?: string;
  }): Promise<{ timeLabel: string; value: number }[]> {
    try {
      return await this.orderRepository.getSalesAndPendingSummaryByTime(options);
    } catch (error: any) {
      throw new HttpException(500, `Error fetching ${options.type} graph summary: ${error.message}`);
    }
  }
}
