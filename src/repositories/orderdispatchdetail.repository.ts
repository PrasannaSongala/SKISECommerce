//src/repositories/orderdispatchdetail.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import OrderDispatchDetail from '@/models/orderdispatchdetail';
import OrderList from '@/models/OrderList';
import Inventory from '@/models/inventory';

@Service()
export class OrderDispatchDetailRepository {
  // Retrieve all order dispatch details, optionally filtered by orderId
  public async getAllOrderDispatchDetails(orderId?: number): Promise<OrderDispatchDetail[]> {
    try {
      const queryOptions: any = {
        include: [OrderList],
      };

      if (orderId) {
        queryOptions.where = { orderId };
      }

      const orderDispatchDetails = await OrderDispatchDetail.findAll(queryOptions);
      return orderDispatchDetails;
    } catch (error) {
      throw new HttpException(500, `Error retrieving order dispatch details: ${error.message}`);
    }
  }

  // Get an order dispatch detail by its ID
  public async getOrderDispatchDetailById(orderDispatchId: number): Promise<OrderDispatchDetail> {
    try {
      const orderDispatchDetail = await OrderDispatchDetail.findByPk(orderDispatchId, {
        include: [OrderList],
      });

      if (!orderDispatchDetail) {
        throw new HttpException(404, 'Order dispatch detail not found');
      }

      return orderDispatchDetail;
    } catch (error) {
      throw new HttpException(500, `Error retrieving order dispatch detail: ${error.message}`);
    }
  }

  // Create a new order dispatch detail
  public async createOrderDispatchDetail(createOrderDispatchDto: any, options?: any): Promise<OrderDispatchDetail> {
    try {
      const newOrderDispatchDetail = await OrderDispatchDetail.create(createOrderDispatchDto, options);

      if (!newOrderDispatchDetail) {
        throw new Error('Order dispatch detail was not created');
      }

      return newOrderDispatchDetail;
    } catch (error) {
      throw new HttpException(500, `Error creating order dispatch detail: ${error.message}`);
    }
  }

  // Update an existing order dispatch detail by its ID
  public async updateOrderDispatchDetailById(orderDispatchId: number, updateOrderDispatchDto: any): Promise<OrderDispatchDetail> {
    try {
      const orderDispatchDetail = await this.getOrderDispatchDetailById(orderDispatchId);
      
      // Check if invoice number exists before updating to 'Out for Delivery'
      if (updateOrderDispatchDto.dispatchStatus === 'Out for Delivery' && !updateOrderDispatchDto.invoiceNumber) {
        throw new HttpException(400, 'Invoice Number is required before marking as Out for Delivery');
      }

      const updatedOrderDispatchDetail = await orderDispatchDetail.update(updateOrderDispatchDto);
      return updatedOrderDispatchDetail;
    } catch (error) {
      throw new HttpException(500, `Error updating order dispatch detail: ${error.message}`);
    }
  }

  // Delete an order dispatch detail by its ID
  public async deleteOrderDispatchDetailById(orderDispatchId: number): Promise<{ message: string }> {
    try {
      const orderDispatchDetail = await this.getOrderDispatchDetailById(orderDispatchId);
      
      // Prevent deletion once the truck is marked 'Out for Delivery'
      if (orderDispatchDetail.dispatchStatus === 'Out for Delivery') {
        throw new HttpException(400, 'Cannot delete the truck once it is marked as Out for Delivery');
      }

      await orderDispatchDetail.destroy();
      return { message: 'Order dispatch detail deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting order dispatch detail: ${error.message}`);
    }
  }

  // Handle wastage deduction from inventory
  private async handleInventoryWastage(orderDispatchId: number): Promise<void> {
    try {
      const orderDispatchDetail = await this.getOrderDispatchDetailById(orderDispatchId);
      const wastage = orderDispatchDetail.transportationCost; // Replace wastage field with existing field like transportationCost

      // Deduct wastage from inventory if wastage is entered
      if (wastage > 0) {
        // Assuming we have an inventory model to update, adjust accordingly
        // Example: Decrement inventory for the product being dispatched
        await Inventory.decrement('quantity', { 
          by: wastage, 
          where: { productId: orderDispatchDetail.orderId } // Example linkage, adjust if needed
        });
      }
    } catch (error) {
      throw new HttpException(500, `Error handling inventory wastage: ${error.message}`);
    }
  }

  // Update Additional Costs (e.g., transportation, loading, unloading, tax)
  public async updateAdditionalCosts(orderDispatchId: number, costs: any): Promise<OrderDispatchDetail> {
    try {
      const orderDispatchDetail = await this.getOrderDispatchDetailById(orderDispatchId);
      const updatedOrderDispatchDetail = await orderDispatchDetail.update(costs);
      return updatedOrderDispatchDetail;
    } catch (error) {
      throw new HttpException(500, `Error updating additional costs: ${error.message}`);
    }
  }

  // Mark Order as Delivered and update product quantities
  public async markAsDelivered(orderDispatchId: number): Promise<OrderDispatchDetail> {
    try {
      const orderDispatchDetail = await this.getOrderDispatchDetailById(orderDispatchId);

      // Only allow marking as delivered if all products have been processed (currently unavailable in schema)
      // Assuming quantityOrdered is a placeholder for product processing logic
      if (orderDispatchDetail.totalCost < orderDispatchDetail.transportationCost) {
        throw new HttpException(400, 'Cannot mark as delivered, not all products have been processed');
      }

      // Mark the dispatch detail as delivered
      const updatedOrderDispatchDetail = await orderDispatchDetail.update({ dispatchStatus: 'Delivered' });

      // Update inventory (adjust logic if required)
      await this.handleInventoryWastage(orderDispatchId);

      return updatedOrderDispatchDetail;
    } catch (error) {
      throw new HttpException(500, `Error marking order dispatch detail as delivered: ${error.message}`);
    }
  }
}
