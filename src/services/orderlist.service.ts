// src/services/orderlist.service.ts

import { Service } from 'typedi';
import { OrderRepository } from '@/repositories/orderlist.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import { OrderListDto, CreateOrderlistDto, UpdateOrderlistDto, OrderlistResponseDto } from '@/dtos/orderlist.dto';
import OrderList from '@/models/OrderList';

@Service()
export class OrderListService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  /**
   * Get all orders by locationId with filters and pagination.
   * @param locationId The location's ID.
   * @param filters The filters to apply (orderStatus, paymentStatus, limit, offset).
   * @returns A list of orders in the response DTO format.
   */
  async findAllByLocation(
    locationId: number, 
    filters: any = {}
  ): Promise<OrderlistResponseDto[]> {
    try {
      // Validate filters
      const validOrderStatuses = [
        'New', 'Pending', 'Shipped', 'Delivered', 'Cancelled', 'Approved', 'PostDelivered', 'Closed'
      ];
      const validPaymentStatuses = ['paid', 'pending', 'failed'];

      if (filters.orderStatus && !validOrderStatuses.includes(filters.orderStatus)) {
        throw new HttpException(400, 'Invalid order status');
      }
      if (filters.paymentStatus && !validPaymentStatuses.includes(filters.paymentStatus)) {
        throw new HttpException(400, 'Invalid payment status');
      }

      // Fetch orders from repository
      const orders = await this.orderRepository.getAllOrdersByLocationId(locationId, filters);
      
      // Map orders to DTOs
      const orderDtos = orders.map(order => this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto));
      return orderDtos;
    } catch (error) {
      throw new HttpException(500, `Error retrieving orders: ${error.message}`);
    }
  }

  /**
   * Get a single order by ID.
   * @param orderId The order's ID.
   * @returns The order in response DTO format.
   */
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

  /**
   * Create a new order.
   * @param createOrderDto The data to create a new order.
   * @returns The inserted order ID.
   */
  async createOrder(createOrderDto: CreateOrderlistDto): Promise<{ insertId: number }> {
    try {
      // Prepare data to create order
      const orderData = {
        ...createOrderDto,
        orderStatus: createOrderDto.orderStatus || 'New', // Default order status
        isInterStateDelivery: createOrderDto.isInterStateDelivery ?? false,
        interestPercentage: createOrderDto.interestPercentage ?? 0,
      };

      // Call repository to create the order
      const { insertId } = await this.orderRepository.createOrder(orderData);
      return { insertId };
    } catch (error) {
      throw new HttpException(500, `Error creating order: ${error.message}`);
    }
  }

  /**
   * Update an existing order by ID.
   * @param orderId The ID of the order to update.
   * @param updateOrderDto The DTO containing the updated order details.
   * @returns The updated order in response DTO format.
   */
  async updateOrderById(orderId: number, updateOrderDto: UpdateOrderlistDto): Promise<OrderlistResponseDto> {
    try {
      if (isNaN(orderId)) {
        throw new HttpException(400, 'ID must be an integer number');
      }

      // Fetch order and update it
      const updatedOrder = await this.orderRepository.updateOrderById(orderId, updateOrderDto);
      
      // If no rows were updated
      if (!updatedOrder) {
        throw new HttpException(404, `Order with ID ${orderId} not found`);
      }

      // Check if any fields were updated
      if (updatedOrder[0] === 0) {
        throw new HttpException(400, 'No changes were made to the order');
      }

      // Map to DTO before returning
      return this.autoMapper.mapper.map(updatedOrder, OrderList, OrderlistResponseDto);
    } catch (error) {
      console.error('Error updating order:', error);
      throw new HttpException(500, `Error updating order: ${error.message}`);
    }
  }

  /**
   * Delete an order by ID and return a success message.
   * @param orderId The ID of the order to delete.
   * @returns A success message.
   */
  async deleteOrderById(orderId: number): Promise<string> {
    try {
      // Call repository to delete the order
      const message = await this.orderRepository.deleteOrderById(orderId);
      return message;
    } catch (error) {
      throw new HttpException(500, `Error deleting order: ${error.message}`);
    }
  }

  /**
   * Get orders by locationId and orderStatus.
   * @param locationId The location's ID.
   * @param orderStatus The status of the orders to retrieve.
   * @returns A list of orders with the specified locationId and orderStatus.
   */
  async getOrdersByLocationIdAndStatus(
    locationId: number, 
    orderStatus: string
  ): Promise<OrderlistResponseDto[]> {
    try {
      // Validate the provided orderStatus
      const validOrderStatuses = [
        'New', 'Pending', 'Shipped', 'Delivered', 'Cancelled', 'Approved', 'PostDelivered', 'Closed'
      ];
      if (!validOrderStatuses.includes(orderStatus)) {
        throw new HttpException(400, 'Invalid order status');
      }

      // Fetch orders from repository
      const orders = await this.orderRepository.getOrdersByLocationIdAndStatus(locationId, orderStatus);
      
      // Map orders to DTOs
      const orderDtos = orders.map(order => this.autoMapper.mapper.map(order, OrderList, OrderlistResponseDto));
      return orderDtos;
    } catch (error) {
      throw new HttpException(500, `Error retrieving orders by locationId and orderStatus: ${error.message}`);
    }
  }

}
