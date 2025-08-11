//src/controllers/orderlist.controller.ts

import { JsonController, Get, Post, Put, Delete, Param, Body, UseBefore, QueryParam } from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { OrderListService } from '@/services/orderlist.service';
import { CreateOrderlistDto, UpdateOrderlistDto, OrderlistResponseDto } from '@/dtos/orderlist.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

interface OrderFilters {
  orderStatus?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
}

interface OrderFilters {
  orderStatus?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: string;
}

@Service()
@JsonController('/orderlist')
export class OrderListController {
  constructor(private readonly orderListService: OrderListService) {}

  private isValidDate(dateString: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    return regex.test(dateString);
  }

  @Get('')
  @OpenAPI({
    summary: 'Get all orders by location ID',
    description: 'Returns a list of orders filtered by location ID with optional filters and sorting',
  })
  async getAllOrdersByLocation(
    @QueryParam('locationId') locationId: number,
    @QueryParam('orderStatus') orderStatus?: string,
    @QueryParam('paymentStatus') paymentStatus?: string,
    @QueryParam('startDate') startDate?: string,
    @QueryParam('endDate') endDate?: string,
    @QueryParam('sortBy') sortBy: string = 'createdAt',
    @QueryParam('sortOrder') sortOrder: string = 'desc'
  ): Promise<OrderlistResponseDto[]> {
    try {
      if (startDate && !this.isValidDate(startDate)) {
        throw new HttpException(400, 'Invalid start date format, expected YYYY-MM-DD');
      }
      if (endDate && !this.isValidDate(endDate)) {
        throw new HttpException(400, 'Invalid end date format, expected YYYY-MM-DD');
      }

      const filters: OrderFilters = { orderStatus, paymentStatus, startDate, endDate, sortBy, sortOrder };

      const orders = await this.orderListService.findAllByLocation(locationId, filters);

      return orders;
    } catch (error) {
      console.error('Error in getAllOrdersByLocation controller:', error);
      throw new HttpException(500, `Error retrieving orders: ${error.message}`);
    }
  }

  // Get an order by ID
  @Get('/:id')
  @OpenAPI({
    summary: 'Get an order by ID',
    description: 'Returns details of a specific order by its ID',
  })
  async getOrderById(@Param('id') orderId: number): Promise<OrderlistResponseDto> {
    try {
      return await this.orderListService.getOrderById(orderId);
    } catch (error) {
      console.error('Error in getOrderById controller:', error);
      throw new HttpException(500, `Error retrieving order: ${error.message}`);
    }
  }

  // Create a new order
  @Post('')
  @OpenAPI({
    summary: 'Create a new order',
    description: 'Creates a new order and returns the insertId of the created order',
  })
  @UseBefore(validationMiddleware(CreateOrderlistDto))
  async createOrder(@Body() createOrderDto: CreateOrderlistDto): Promise<{ insertId: number }> {
    try {
      const { insertId } = await this.orderListService.createOrder(createOrderDto);
      return { insertId };
    } catch (error) {
      console.error('Error in createOrder controller:', error);
      throw new HttpException(500, `Error creating order: ${error.message}`);
    }
  }

  // Update an order by ID
  @Put('/:id')
  @OpenAPI({
    summary: 'Update an order by ID',
    description: 'Updates the details of a specific order by its ID',
  })
  @UseBefore(validationMiddleware(UpdateOrderlistDto))
  async updateOrderById(
    @Param('id') orderId: number,  
    @Body() updateOrderDto: UpdateOrderlistDto  
  ): Promise<OrderlistResponseDto> {
    if (isNaN(orderId)) {
      throw new HttpException(400, 'ID must be an integer number');
    }

    try {
      const updatedOrder = await this.orderListService.updateOrderById(orderId, updateOrderDto);

      if (!updatedOrder) {
        throw new HttpException(404, `Order with ID ${orderId} not found`);
      }

      return updatedOrder;
    } catch (error) {
      console.error('Error in updateOrderById controller:', error);
      throw new HttpException(500, `Error updating order: ${error.message}`);
    }
  }

  // Delete an order by ID
  @Delete('/:id')
  @OpenAPI({
    summary: 'Delete an order by ID',
    description: 'Deletes a specific order by its ID',
  })
  async deleteOrderById(@Param('id') orderId: number): Promise<{ message: string }> {
    try {
      const deletedOrderMessage = await this.orderListService.deleteOrderById(orderId);
      if (!deletedOrderMessage) {
        throw new HttpException(404, `Order with ID ${orderId} not found`);
      }
      return { message: 'Order deleted successfully' };
    } catch (error)      {
      console.error('Error in deleteOrderById controller:', error);
      throw new HttpException(500, `Error deleting order: ${error.message}`);
    }
  }

  // Get orders by locationId and orderStatus
  @Get('/location/:locationId/status/:orderStatus')
  @OpenAPI({
    summary: 'Get orders by location ID and order status',
    description: 'Returns a list of orders filtered by location ID and order status',
  })
  async getOrdersByLocationIdAndStatus(
    @Param('locationId') locationId: number,
    @Param('orderStatus') orderStatus: string
  ): Promise<OrderlistResponseDto[]> {
    try {
      return await this.orderListService.getOrdersByLocationIdAndStatus(locationId, orderStatus);
    } catch (error) {
      console.error('Error in getOrdersByLocationIdAndStatus controller:', error);
      throw new HttpException(500, `Error retrieving orders: ${error.message}`);
    }
  }

   // Optional: Add an endpoint for dashboard summary if you want to expose that too:
 @Get('/dashboard-summary/:locationId')
@OpenAPI({
  summary: 'Get dashboard order summary by location ID with optional date filter',
  description: 'Returns counts of orders by various statuses, optionally filtered by date range',
})
async getDashboardOrderSummary(
  @Param('locationId') locationId: string,
  @QueryParam('startDate') startDate?: string,
  @QueryParam('endDate') endDate?: string,
): Promise<Record<string, number>> {
  // Validate locationId is a valid number
  const locId = Number(locationId);
  if (isNaN(locId)) {
    throw new HttpException(400, 'Invalid locationId, must be a number');
  }

  // Simple YYYY-MM-DD date format validation
  const isValidDate = (dateStr: string) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr);

  if (startDate && !isValidDate(startDate)) {
    throw new HttpException(400, 'Invalid startDate format, expected YYYY-MM-DD');
  }
  if (endDate && !isValidDate(endDate)) {
    throw new HttpException(400, 'Invalid endDate format, expected YYYY-MM-DD');
  }

  // Delegate to service method
  return this.orderListService.getDashboardOrderSummary(locId, startDate, endDate);
}

// Sales summary endpoint
  @Get('/sales-summary/:locationId')
  @OpenAPI({
    summary: 'Get sales summary by location ID with optional date filter',
    description: 'Returns sales summary like total sales, pending amounts, purchases, etc.',
  })
  async getSalesSummary(
    @Param('locationId') locationId: string,
    @QueryParam('startDate') startDate?: string,
    @QueryParam('endDate') endDate?: string,
  ): Promise<{
    totalSales: number;
    pendingAmount: number;
  }> {
    const locId = Number(locationId);
    if (isNaN(locId)) {
      throw new HttpException(400, 'Invalid locationId, must be a number');
    }

    const isValidDate = (dateStr: string) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
    if (startDate && !isValidDate(startDate)) {
      throw new HttpException(400, 'Invalid startDate format, expected YYYY-MM-DD');
    }
    if (endDate && !isValidDate(endDate)) {
      throw new HttpException(400, 'Invalid endDate format, expected YYYY-MM-DD');
    }

    return this.orderListService.getSalesSummary(locId, startDate, endDate);
  }


  @Get('/profit-loss-summary/:locationId')
@OpenAPI({
  summary: 'Get profit/loss statistics by location ID with optional date filter',
  description: 'Returns average selling price, cost price, and profit per unit sold for delivered orders.',
})
async getProfitLossStatistics(
  @Param('locationId') locationId: string,
  @QueryParam('startDate') startDate?: string,
  @QueryParam('endDate') endDate?: string,
): Promise<{
  averageSellingPrice: number;
  averageCostPrice: number;
  averageProfit: number;
}> {
  const locId = Number(locationId);
  if (isNaN(locId)) {
    throw new HttpException(400, 'Invalid locationId, must be a number');
  }

  const isValidDate = (dateStr: string) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr);

  if (startDate && !isValidDate(startDate)) {
    throw new HttpException(400, 'Invalid startDate format, expected YYYY-MM-DD');
  }
  if (endDate && !isValidDate(endDate)) {
    throw new HttpException(400, 'Invalid endDate format, expected YYYY-MM-DD');
  }

  return await this.orderListService.getProfitLossStatistics(locId, startDate, endDate);
}


  @Post('/:id/mark-payment')
@OpenAPI({
  summary: 'Mark payment for an order',
  description: 'Marks payment for orders in New, Approved, or Post Delivered status',
})
async markPayment(@Param('id') orderId: number): Promise<OrderlistResponseDto> {
  return await this.orderListService.updateOrderStatusAction(orderId, 'markPaid');
}

@Post('/:id/approve')
@OpenAPI({
  summary: 'Approve a New order',
  description: 'Approves an order only if its current status is New',
})
async approveOrder(@Param('id') orderId: number): Promise<OrderlistResponseDto> {
  return await this.orderListService.updateOrderStatusAction(orderId, 'approve');
}

 /**
   * Graph: Total Sales vs Time
   * Example: /orderlist/graphs/sales-vs-time/1?timeDuration=monthly&valueType=amount
   */
  @Get('/graphs/sales-vs-time/:locationId')
  @OpenAPI({ summary: 'Graph: Total Sales vs Time' })
  async getSalesGraphByDate(
    @Param('locationId') locationId: string,
    @QueryParam('timeDuration') timeDuration: 'weekly' | 'monthly' | 'yearly' = 'monthly',
    @QueryParam('valueType') valueType: 'amount' | 'quantity' = 'amount',
    @QueryParam('category') category?: string,
  ): Promise<{ timeLabel: string; value: number }[]> {
    return await this.orderListService.getSalesAndPendingSummaryByTime({
      locationId: Number(locationId),
      type: 'sales',
      timeDuration,
      valueType,
      category,
    });
  }

  /**
   * Graph: Total Pending Amount vs Time
   * Example: /orderlist/graphs/pending-vs-time/1?timeDuration=monthly&orderType=allOrders
   */
  // src/controllers/orderlist.controller.ts

@Get('/graphs/pending-vs-time/:locationId')
@OpenAPI({ summary: 'Graph: Total Pending Amount vs Time' })
async getPendingAmountGraphByDate(
  @Param('locationId') locationId: string,
  @QueryParam('timeDuration') timeDuration: 'weekly' | 'monthly' | 'yearly' = 'monthly',
  @QueryParam('orderType') orderType: 'allOrders' | 'pastDueDate' = 'allOrders',
  @QueryParam('startDate') startDate?: string,
  @QueryParam('endDate') endDate?: string,
): Promise<{ timeLabel: string; value: number }[]> {
  return await this.orderListService.getSalesAndPendingSummaryByTime({
    locationId: Number(locationId),
    type: 'pending',
    timeDuration,
    orderType,
    startDate,
    endDate,
  });
}


}
