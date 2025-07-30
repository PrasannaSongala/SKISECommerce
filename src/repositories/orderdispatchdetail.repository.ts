//src/repositories/orderdispatchdetail.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import OrderDispatchDetail from '@/models/orderdispatchdetail';
import OrderList from '@/models/OrderList';
import dayjs from 'dayjs';
import { Op } from 'sequelize';

@Service()
export class OrderDispatchDetailRepository {
  // 1. Get all dispatch details
  public async getAllOrderDispatchDetails(orderId?: number): Promise<OrderDispatchDetail[]> {
    try {
      const query: any = {
        include: [{ model: OrderList, as: 'order' }]
      };
      if (orderId) query.where = { orderId };
      return await OrderDispatchDetail.findAll(query);
    } catch (error) {
      throw new HttpException(500, `Error fetching dispatch details: ${error.message}`);
    }
  }

  // 2. Get single dispatch detail
  public async getOrderDispatchDetailById(id: number): Promise<OrderDispatchDetail> {
    try {
      const dispatch = await OrderDispatchDetail.findByPk(id, {
        include: [{ model: OrderList, as: 'order' }]
      });
      if (!dispatch) throw new HttpException(404, 'Dispatch not found');
      return dispatch;
    } catch (error) {
      throw new HttpException(500, `Error fetching dispatch detail: ${error.message}`);
    }
  }

  // 3. Create new dispatch (Truck)
  public async createOrderDispatchDetail(data: any): Promise<OrderDispatchDetail> {
    try {
      return await OrderDispatchDetail.create(data);
    } catch (error) {
      throw new HttpException(500, `Error creating dispatch: ${error.message}`);
    }
  }

  // 4. Update dispatch (edit truck, invoice, vehicle details)
  public async updateOrderDispatchDetailById(id: number, data: any): Promise<OrderDispatchDetail> {
    try {
      const dispatch = await this.getOrderDispatchDetailById(id);

      if (data.dispatchStatus === 'Out for Delivery' && !data.invoiceNumber) {
        throw new HttpException(400, 'Invoice Number is required before marking as Out for Delivery');
      }

      const updated = await dispatch.update(data);

      if (data.dispatchStatus === 'Out for Delivery') {
        await this.handleCreditLogic(dispatch.orderId);
        await this.updateOrderStatusToOutForDelivery(dispatch.orderId);
        await dispatch.update({ outForDeliveryAt: new Date() });

        // TODO: Trigger invoice generation and email/send PDF here
        // await this.invoiceService.sendInvoice(dispatch.orderId, dispatch.id);
      }

      return updated;
    } catch (error) {
      throw new HttpException(500, `Error updating dispatch: ${error.message}`);
    }
  }

  // 5. Delete dispatch (only allowed if status is "New")
  public async deleteOrderDispatchDetailById(id: number): Promise<{ message: string }> {
    try {
      const dispatch = await this.getOrderDispatchDetailById(id);
      if (dispatch.dispatchStatus !== 'New') {
        throw new HttpException(400, 'Cannot delete truck after marking as Out for Delivery');
      }
      await dispatch.destroy();
      return { message: 'Dispatch deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting dispatch: ${error.message}`);
    }
  }

  // 6. Mark as delivered (adds delivery info section)
  public async markAsDelivered(id: number, deliveryData?: any): Promise<OrderDispatchDetail> {
    try {
      const dispatch = await this.getOrderDispatchDetailById(id);

      if (!dispatch.invoiceNumber) {
  throw new HttpException(400, 'Invoice number must be set before marking as out for delivery');
}


      const updated = await dispatch.update({
        dispatchStatus: 'Delivered',
        ...deliveryData // Expects: receiverName, receiverMobile, deliveryComments
      });

      return updated;
    } catch (error) {
      throw new HttpException(500, `Error marking dispatch as delivered: ${error.message}`);
    }
  }

  // 7. Update additional costs (transport, loading, unloading, taxes)
  public async updateAdditionalCosts(id: number, costData: any): Promise<OrderDispatchDetail> {
    try {
      const dispatch = await this.getOrderDispatchDetailById(id);
      return await dispatch.update(costData);
    } catch (error) {
      throw new HttpException(500, `Error updating additional costs: ${error.message}`);
    }
  }

  // --- Utility Methods ---

  // 8. Handle credit date calculation if order is on credit terms
  private async handleCreditLogic(orderId: number): Promise<void> {
    const order = await OrderList.findByPk(orderId);
    if (!order) return;

    if (order.preferredPaymentMethod === 'Credit' && order.creditDays != null) {
      const creditDate = dayjs().add(order.creditDays, 'day').toDate();

      await OrderDispatchDetail.update(
        { creditDate },
        { where: { orderId } }
      );
    }
  }

  // 9. Update order status if any truck is marked as "Out for Delivery"
  private async updateOrderStatusToOutForDelivery(orderId: number): Promise<void> {
    const count = await OrderDispatchDetail.count({
      where: {
        orderId,
        dispatchStatus: 'Out for Delivery'
      }
    });

    if (count >= 1) {
      await OrderList.update(
        { orderStatus: 'Out for Delivery' },
        { where: { id: orderId } }
      );
    }
  }

  // src/repositories/orderdispatchdetail.repository.ts

public async markAsOutForDelivery(orderDispatchId: number): Promise<OrderDispatchDetail> {
  const dispatch = await OrderDispatchDetail.findByPk(orderDispatchId);
  if (!dispatch) throw new HttpException(404, 'Dispatch truck not found');

  if (!dispatch.invoiceNumber) {
    throw new HttpException(400, 'Invoice number must be set before marking as out for delivery');
  }

// Mark dispatch status
dispatch.dispatchStatus = 'OutForDelivery';

const order = await OrderList.findByPk(dispatch.orderId);

// Set credit date if payment is on credit
if (order?.preferredPaymentMethod === 'Credit') {
  const creditDays = order.creditDays ?? 0;
  dispatch.creditDate = dayjs().add(creditDays, 'day').toDate(); // store actual date
  dispatch.creditDateDay = creditDays; // optionally keep the number
}

  await dispatch.save();
  return dispatch;
}

}
