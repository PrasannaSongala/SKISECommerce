// src/repositories/orderlist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import OrderList from '@/models/OrderList';
import OrderItem from '@/models/orderitem';
import { Sequelize } from 'sequelize';
import { Op } from 'sequelize';
import OrderDispatchDetail from '@/models/orderdispatchdetail';
import dayjs from 'dayjs';


@Service()
export class OrderRepository {

  private readonly validOrderStatuses = [
  'New', 'Pending', 'Shipped', 'Delivered', 'Cancelled', 'Approved',
  'PostDelivered', 'Closed', 'ReadytoSendQuotation', 'AdvancePaymentPending',
  'PendingApproval', 'DispatchDetailsPending', 'OutforDelivery', 'PaymentPending',
  'RequestforCancellation', 'WaitingtobeClosed'
];


  private readonly validPaymentStatuses = ['paid', 'pending', 'failed'];

  private readonly statusMapping: Record<string, string> = {
    'New': 'newOrders',
    'Ready to Send Quotation': 'readyToSendQuotation',
    'Advance Payment Pending': 'advancePaymentPending',
    'Pending Approval': 'pendingApproval',
    'Approved - Dispatch Details Pending': 'dispatchDetailsPending',
    'Out for Delivery': 'outForDelivery',
    'Payment Pending': 'paymentPending',
    'Waiting to be Closed': 'waitingToBeClosed',
    'Closed': 'completed',
    'Cancelled': 'canceledOrders',
    'Request for Cancellation': 'requestForCancellation',
  };

  private readonly validStatusTransitions: Record<string, string[]> = {
     'New': ['Pending', 'Cancelled', 'Approved'], // ✅ Added "Approved"
    'Pending': ['Shipped', 'Cancelled'],
    'Shipped': ['Delivered', 'Cancelled'],
    'Delivered': ['Closed'],
    'Cancelled': [],
    'Approved': ['PostDelivered'],
    'PostDelivered': ['Out for Delivery'],
    'Out for Delivery': ['Delivered'],
    'Payment Pending': ['Closed']
  };
 
  /**
   * Retrieve all orders by locationId with optional filters.
   */
  public async getAllOrdersByLocationId(locationId: number, filters: { orderStatus?: string, paymentStatus?: string } = {}): Promise<OrderList[]> {
    try {
      const { orderStatus, paymentStatus } = filters;

      if (orderStatus && !this.validOrderStatuses.includes(orderStatus)) {
        throw new HttpException(400, `Invalid order status: ${orderStatus}`);
      }
      if (paymentStatus && !this.validPaymentStatuses.includes(paymentStatus)) {
        throw new HttpException(400, `Invalid payment status: ${paymentStatus}`);
      }

      const whereConditions: any = { locationId };

      if (orderStatus) whereConditions.orderStatus = orderStatus;
      if (paymentStatus) whereConditions.paymentStatus = paymentStatus;

      return await OrderList.findAll({
        where: whereConditions,
        order: [['createdAt', 'DESC']],
      });
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving orders for locationId ${locationId}: ${error.message}`);
    }
  }

  /**
   * Get orders by locationId and orderStatus.
   */
  public async getOrdersByLocationIdAndStatus(locationId: number, orderStatus: string): Promise<OrderList[]> {
  try {
    // Validate input orderStatus
    if (!this.validOrderStatuses.includes(orderStatus)) {
      throw new HttpException(400, `Invalid order status: ${orderStatus}`);
    }

    return await OrderList.findAll({
      where: { locationId, orderStatus },
      order: [['id', 'ASC']],
    });
  } catch (error: any) {
    throw new HttpException(500, `Error retrieving orders by locationId and orderStatus: ${error.message}`);
  }
}



  /**
   * Get an order by its ID.
   */
  public async getOrderById(orderId: number): Promise<OrderList> {
    try {
      if (isNaN(orderId)) {
        throw new HttpException(400, 'Order ID must be a valid number');
      }
      const order = await OrderList.findByPk(orderId);
      if (!order) throw new HttpException(404, 'Order not found');
      return order;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving order: ${error.message}`);
    }
  }

  /**
   * Create a new order.
   */
  public async createOrder(createOrderDto: any): Promise<{ insertId: number }> {
    try {
      const orderStatus = createOrderDto.orderStatus || 'New';
      if (!this.validOrderStatuses.includes(orderStatus)) {
        throw new HttpException(400, `Invalid order status: ${orderStatus}`);
      }

      const newOrder = await OrderList.create({ ...createOrderDto, orderStatus });
      if (!newOrder.id) throw new HttpException(500, 'Order ID was not generated after insertion');

      return { insertId: newOrder.id };
    } catch (error: any) {
      throw new HttpException(500, `Error creating order: ${error.message}`);
    }
  }

  /**
   * Update an existing order by ID.
   */
  public async updateOrderById(orderId: number, updateOrderDto: any): Promise<OrderList> {
    try {
      if (isNaN(orderId)) {
        throw new HttpException(400, 'Order ID must be a valid number');
      }

      const order = await this.getOrderById(orderId);

      if (updateOrderDto.paymentStatus && !this.validPaymentStatuses.includes(updateOrderDto.paymentStatus)) {
        throw new HttpException(400, `Invalid payment status: ${updateOrderDto.paymentStatus}`);
      }

     if (updateOrderDto.orderStatus) {
  const currentStatus = order.orderStatus;
  const nextStatus = updateOrderDto.orderStatus;
  const validNextStatuses = this.validStatusTransitions[currentStatus] || [];

  if (!validNextStatuses.includes(nextStatus)) {
    throw new HttpException(400, `Invalid status transition from ${currentStatus} to ${nextStatus}`);
  }
}


      return await order.update(updateOrderDto);
    } catch (error: any) {
      console.error('Error updating order:', error);
      throw new HttpException(500, `Error updating order: ${error.message}`);
    }
  }

  /**
   * Delete an order by ID.
   */
  public async deleteOrderById(orderId: number): Promise<string> {
    try {
      if (isNaN(orderId)) {
        throw new HttpException(400, 'Order ID must be a valid number');
      }

      const order = await this.getOrderById(orderId);
      await order.destroy();

      return 'Record deleted successfully';
    } catch (error: any) {
      throw new HttpException(500, `Error deleting order: ${error.message}`);
    }
  }

  /**
   * Calculate and update total cost for an order by summing its order items.
   */
  public async calculateTotalCostByOrderId(orderId: number): Promise<number> {
    try {
      const order = await this.getOrderById(orderId);
      const orderItems = await OrderItem.findAll({ where: { orderId } });

      const totalCost = orderItems.reduce((acc, item) => {
        const baseRate = (item.primaryRate ?? 0) * (item.quantity ?? 1) * (item.conversionRatio ?? 1);
        const cgstAmount = baseRate * (item.cgstPercent ?? 0) / 100;
        const sgstAmount = baseRate * (item.sgstPercent ?? 0) / 100;
        const igstAmount = baseRate * (item.igstPercent ?? 0) / 100;
        return acc + baseRate + cgstAmount + sgstAmount + igstAmount;
      }, 0);

      await order.update({ totalCost });
      return totalCost;
    } catch (error: any) {
      throw new HttpException(500, `Error calculating total cost: ${error.message}`);
    }
  }

 /**
 * Get dashboard order summary counts by order status for a location.
 */
public async getDashboardOrderSummary(
  locationId: number,
  startDate?: string,  // ISO date string or Date object
  endDate?: string
): Promise<Record<string, number>> {
  try {
    const whereConditions: any = { locationId };

    // Add date filtering if startDate or endDate provided
    if (startDate || endDate) {
      whereConditions.createdAt = {};
      if (startDate) {
        whereConditions.createdAt[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);  // Include full end day
        whereConditions.createdAt[Op.lte] = end;
      }
    }

    const result = await OrderList.findAll({
      where: whereConditions,
      attributes: [
        'orderStatus',
        [Sequelize.fn('COUNT', Sequelize.col('orderStatus')), 'count']
      ],
      group: ['orderStatus'],
    });

    const rawCounts: Record<string, number> = {};
    for (const row of result) {
    const { orderStatus, count } = row.toJSON() as unknown as { orderStatus: string; count: number };
      rawCounts[orderStatus] = Number(count);
    }

    const summary: Record<string, number> = {
      totalOrders: 0,
      newOrders: 0,
      readyToSendQuotation: 0,
      advancePaymentPending: 0,
      pendingApproval: 0,
      dispatchDetailsPending: 0,
      outForDelivery: 0,
      paymentPending: 0,
      waitingToBeClosed: 0,
      completed: 0,
      canceledOrders: 0,
      requestForCancellation: 0,
    };

    for (const [status, count] of Object.entries(rawCounts)) {
      summary.totalOrders += count;

      const key = this.statusMapping[status];
      if (key) summary[key] += count;
    }

    return summary;
  } catch (error: any) {
    throw new HttpException(500, `Error generating dashboard order summary: ${error.message}`);
  }
}

public async getSalesSummary(
  locationId: number,
  startDate?: string,
  endDate?: string
): Promise<{ totalSales: number; pendingAmount: number }> {
  try {
    const validOrderStatuses = [
      'outForDelivery',
      'orderDelivered',
      'deliveredPaymentPending',
      'deliveredClosed',
    ];
    const validDispatchStatuses = ['outForDelivery', 'delivered'];

    let dateFilter = {};
    const isValidDate = (d: any) => !isNaN(Date.parse(d));

    if (startDate && endDate && isValidDate(startDate) && isValidDate(endDate)) {
      dateFilter = {
        createdAt: {
          [Op.between]: [new Date(startDate), new Date(endDate)],
        },
      };
    }

    const result = await OrderList.findOne({
      where: {
        locationId,
        orderStatus: { [Op.in]: validOrderStatuses },
        ...dateFilter,
      },
      include: [
        {
          model: OrderDispatchDetail,
          as: 'dispatchDetails',
          where: {
            dispatchStatus: { [Op.in]: validDispatchStatuses },
          },
          attributes: [], // exclude all columns from dispatchDetails
          required: true,
        },
      ],
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col('OrderList.totalCost')), 'totalSales'],
        [
          Sequelize.fn(
            'SUM',
            Sequelize.literal('OrderList.totalCost - OrderList.advanceTokenCost')
          ),
          'pendingAmount',
        ],
      ],
      raw: true,
      subQuery: false,
    });

    return {
      totalSales: Number(result?.totalSales ?? 0),
      pendingAmount: Number(result?.pendingAmount ?? 0),
    };
  } catch (error: any) {
    throw new HttpException(500, `Error fetching sales summary: ${error.message}`);
  }
}


public async getProfitLossStatistics(
  locationId: number,
  startDate?: string,
  endDate?: string
): Promise<{
  avgSellingPrice: number;
  avgCostPrice: number;
  avgProfit: number;
}> {
  try {
    const whereConditions: any = {
      locationId,
      orderStatus: 'deliveredClosed',
    };

    // Add date filters if provided
    if (startDate && endDate) {
      whereConditions.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      whereConditions.createdAt = { [Op.gte]: new Date(startDate) };
    } else if (endDate) {
      whereConditions.createdAt = { [Op.lte]: new Date(endDate) };
    }

    // Fetch relevant orders
    const orders = await OrderList.findAll({
      where: whereConditions,
      attributes: ['totalCost', 'productCost', 'totalProduct'],
      raw: true,
    });

    let totalSelling = 0;
    let totalProductCost = 0;
    let totalQuantity = 0;

    for (const order of orders) {
      totalSelling += order.totalCost ?? 0;
      totalProductCost += order.productCost ?? 0;
      totalQuantity += order.totalProduct ?? 0;
    }

    const avgSellingPrice = totalQuantity > 0 ? totalSelling / totalQuantity : 0;
    const avgCostPrice = totalQuantity > 0 ? totalProductCost / totalQuantity : 0;
    const avgProfit = avgSellingPrice - avgCostPrice;

    return {
      avgSellingPrice: Number(avgSellingPrice.toFixed(2)),
      avgCostPrice: Number(avgCostPrice.toFixed(2)),
      avgProfit: Number(avgProfit.toFixed(2)),
    };
  } catch (error: any) {
    throw new HttpException(500, `Error calculating profit-loss statistics: ${error.message}`);
  }
}

public async getSalesAndPendingSummaryByTime(options: {
  locationId: number;
  type: 'sales' | 'pending';
  timeDuration: 'weekly' | 'monthly' | 'yearly';
  valueType?: 'amount' | 'quantity';         // Only for sales
  category?: string;                         // Optional filter by category
  orderType?: 'allOrders' | 'pastDueDate';   // Only for pending
  startDate?: string;
  endDate?: string;
}): Promise<{ timeLabel: string; value: number }[]> {
  const {
    locationId,
    type,
    timeDuration,
    valueType = 'amount',
    category,
    orderType = 'allOrders',
    startDate,
    endDate,
  } = options;

  try {
    const dateFormatMap = {
      weekly: '%Y-%u', // ISO week number
      monthly: '%Y-%m',
      yearly: '%Y',
    };

    const dateLabelFormat = {
      weekly: 'YYYY-[W]WW',
      monthly: 'YYYY-MM',
      yearly: 'YYYY',
    };

    const timeColumn = Sequelize.fn(
      'DATE_FORMAT',
      Sequelize.col('OrderList.createdAt'),
      dateFormatMap[timeDuration]
    );

    const attributes: any[] = [[timeColumn, 'timeLabel']];

    if (type === 'sales') {
      if (valueType === 'quantity') {
        attributes.push([
          Sequelize.fn(
            'SUM',
            Sequelize.literal('`orderitems`.`quantity` * `orderitems`.`conversionRatio`')
          ),
          'value',
        ]);
      } else {
        attributes.push([
          Sequelize.fn('SUM', Sequelize.col('OrderList.totalCost')),
          'value',
        ]);
      }
    } else {
      // type === 'pending'
      attributes.push([
        Sequelize.fn(
          'SUM',
          Sequelize.literal('OrderList.totalCost - OrderList.advanceTokenCost')
        ),
        'value',
      ]);
    }

    const whereConditions: any = { locationId };

    // Date range filter
    if (startDate && endDate) {
      whereConditions.createdAt = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
      whereConditions.createdAt = { [Op.gte]: startDate };
    } else if (endDate) {
      whereConditions.createdAt = { [Op.lte]: endDate };
    }

    // Pending-specific filters
    if (type === 'pending') {
      whereConditions.paymentStatus = 'pending';

      if (orderType === 'pastDueDate') {
        whereConditions.orderStatus = {
          [Op.in]: ['Delivered', 'PostDelivered'], // Add more as needed
        };
      }
    }

    const include: any[] = [];

    if (type === 'sales' && valueType === 'quantity') {
      include.push({
        model: OrderItem,
        as: 'orderitems',
        attributes: [],
        required: true,
        where: category ? { category } : undefined,
      });
    }

    type TimeSeriesResult = { timeLabel: string; value: number };

    const result = await OrderList.findAll({
      where: whereConditions,
      include,
      attributes,
      group: ['timeLabel'],
      order: [[Sequelize.literal('timeLabel'), 'ASC']],
      raw: true,
      subQuery: false,
    }) as unknown as TimeSeriesResult[];

    return result.map((row) => ({
      timeLabel: dayjs(row.timeLabel, dateLabelFormat[timeDuration]).format(dateLabelFormat[timeDuration]),
      value: Number(row.value),
    }));
  } catch (error: any) {
    throw new HttpException(500, `Error generating ${type} graph summary: ${error.message}`);
  }
}

}
