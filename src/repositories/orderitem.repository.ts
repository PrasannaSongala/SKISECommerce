//src/repositories/orderitem.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import OrderItem from '@/models/orderitem';
import ProductList from '@/models/productlist';
import OrderList from '@/models/OrderList';
import {  CreateOrderItemDto, UpdateOrderItemDto } from '@/dtos/orderitem.dto';



@Service()
export class OrderItemRepository {
  public async getAllOrderItems(limit = 100, offset = 0): Promise<OrderItem[]> {
    try {
      const orderItems = await OrderItem.findAll({
        limit,
        offset,
        include: [
          { model: ProductList, attributes: ['id', 'name'] },
          { model: OrderList, attributes: ['id', 'orderStatus', 'totalCost'] }
        ]
      });
      return orderItems;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving order items: ${error.message}`);
    }
  }

  public async getOrderItemById(orderItemId: number): Promise<OrderItem> {
    try {
      const orderItem = await OrderItem.findByPk(orderItemId, {
        include: [
          { model: ProductList, attributes: ['id', 'name'] },
          { model: OrderList, attributes: ['id', 'orderStatus', 'totalCost'] }
        ]
      });

      if (!orderItem) {
        throw new HttpException(404, 'Order item not found');
      }

      return orderItem;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving order item: ${error.message}`);
    }
  }

  public async getOrderItemsByProductId(productId: number): Promise<OrderItem[]> {
    try {
      const orderItems = await OrderItem.findAll({
        where: { productId },
        include: [
          { model: ProductList, attributes: ['id', 'name'] },
          { model: OrderList, attributes: ['id', 'orderStatus', 'totalCost'] }
        ]
      });
      return orderItems;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving order items by product ID: ${error.message}`);
    }
  }

  public async getOrderItemsByOrderId(orderId: number): Promise<OrderItem[]> {
    try {
      const orderItems = await OrderItem.findAll({
        where: { orderId },
        include: [
          { model: ProductList, attributes: ['id', 'name'] },
          { model: OrderList, attributes: ['id', 'orderStatus', 'totalCost'] }
        ]
      });
      return orderItems;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving order items by order ID: ${error.message}`);
    }
  }

  public async createOrderItem(createOrderItemDto: CreateOrderItemDto): Promise<OrderItem> {
    try {
      const newOrderItem = await OrderItem.create({ ...createOrderItemDto });
      return newOrderItem;
    } catch (error: any) {
      throw new HttpException(500, `Error creating order item: ${error.message}`);
    }
  }

  public async updateOrderItemById(orderItemId: number, updateOrderItemDto: UpdateOrderItemDto): Promise<OrderItem> {
    try {
      const orderItem = await this.getOrderItemById(orderItemId);
      const updatedOrderItem = await orderItem.update({ ...updateOrderItemDto });
      return updatedOrderItem;
    } catch (error: any) {
      throw new HttpException(500, `Error updating order item: ${error.message}`);
    }
  }

  public async deleteOrderItemById(orderItemId: number): Promise<{ message: string }> {
    try {
      const orderItem = await this.getOrderItemById(orderItemId);
      await orderItem.destroy();
      return { message: 'Order item deleted successfully' };
    } catch (error: any) {
      throw new HttpException(500, `Error deleting order item: ${error.message}`);
    }
  }

  public async calculateTotalCostByOrderId(orderId: number): Promise<number> {
  try {
    const orderItems = await OrderItem.findAll({
      where: { orderId },
      include: [{ model: ProductList }]
    });

    let productCost = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    for (const item of orderItems) {
      const quantity = item.quantity;
      const conversionRatio = item.conversionRatio || 1;
      const rate = item.primaryRate;
      const cgstPercent = item.cgstPercent || 0;
      const sgstPercent = item.sgstPercent || 0;
      const igstPercent = item.igstPercent || 0;

      const base = (quantity / conversionRatio) * rate;

      productCost += base;
      cgst += base * (cgstPercent / 100);
      sgst += base * (sgstPercent / 100);
      igst += base * (igstPercent / 100);
    }

    const order = await OrderList.findByPk(orderId);
    if (!order) throw new HttpException(404, 'Order not found');

    const {
      loadingCost = 0,
      unloadingCost = 0,
      transportationCost = 0,
      discount = 0
    } = order;

    const totalCost =
      productCost + cgst + sgst + igst + loadingCost + unloadingCost + transportationCost - discount;

    // Update order totalCost field
    await order.update({ totalCost: parseFloat(totalCost.toFixed(2)) });

    return parseFloat(totalCost.toFixed(2));
  } catch (error: any) {
    throw new HttpException(500, `Error calculating total cost: ${error.message}`);
  }
}

}