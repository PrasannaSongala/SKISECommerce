//src/repositories/paymentTransactions.repository.ts
 
import { Service } from 'typedi';
import PaymentTransactions from '@/models/paymentTransactions';
import { HttpException } from '@/exceptions/HttpException';
import OrderList from '@/models/OrderList';

@Service()
export class PaymentTransactionsRepository {
  // Get all transactions, optionally filtered by orderId, date range, and paymentModeId
  public async getAllPaymentTransactions(
    orderId?: number,
    startDate?: string,
    endDate?: string,
    paymentModeId?: number
  ): Promise<PaymentTransactions[]> {
    try {
      const whereClause: any = { isDeleted: 0 };

      if (orderId) whereClause.orderId = orderId;
      if (paymentModeId) whereClause.paymentModeId = paymentModeId;
      if (startDate && endDate) {
        whereClause.paymentDate = {
          $between: [new Date(startDate), new Date(endDate)],
        };
      } else if (startDate) {
        whereClause.paymentDate = {
          $gte: new Date(startDate),
        };
      } else if (endDate) {
        whereClause.paymentDate = {
          $lte: new Date(endDate),
        };
      }

      return await PaymentTransactions.findAll({
        where: whereClause,
        include: [{ model: OrderList, as: 'OrderList' }],
        order: [['paymentDate', 'DESC']],
      });
    } catch (error: any) {
      throw new HttpException(500, `Failed to fetch payment transactions: ${error.message}`);
    }
  }

  // Get a payment transaction by ID
  public async getPaymentTransactionById(paymentTransactionId: number): Promise<PaymentTransactions> {
    try {
      const transaction = await PaymentTransactions.findOne({
        where: { id: paymentTransactionId, isDeleted: 0 },
        include: [{ model: OrderList, as: 'OrderList' }],
      });

      if (!transaction) {
        throw new HttpException(404, 'Payment transaction not found');
      }

      return transaction;
    } catch (error: any) {
      throw new HttpException(500, `Failed to retrieve payment transaction: ${error.message}`);
    }
  }

  // Create a payment transaction
  public async createPaymentTransaction(createDto: any): Promise<PaymentTransactions> {
    try {
      const transaction = await PaymentTransactions.create(createDto);

      // After creating, update the order's payment status
      await this.updateOrderPaymentStatus(createDto.orderId);
      return transaction;
    } catch (error: any) {
      throw new HttpException(500, `Failed to create payment transaction: ${error.message}`);
    }
  }

  // Update a payment transaction by ID
  public async updatePaymentTransactionById(
  id: number,
  updateDto: any,
  username?: string
): Promise<PaymentTransactions> {
  try {
    const transaction = await this.getPaymentTransactionById(id);

    if (transaction.paymentMode?.toLowerCase().includes('online')) {
      throw new HttpException(403, 'Online transactions cannot be edited');
    }

    // 👇 Set updatedBy dynamically
    updateDto.updatedBy = username || 'Admin';
    updateDto.updatedAt = new Date();

    await transaction.update(updateDto);
    await this.updateOrderPaymentStatus(transaction.orderId!);

    return transaction;
  } catch (error: any) {
    throw new HttpException(500, `Failed to update payment transaction: ${error.message}`);
  }
}


  // Soft delete a payment transaction by ID
  public async deletePaymentTransactionById(id: number): Promise<{ message: string }> {
    try {
      const transaction = await this.getPaymentTransactionById(id);

      if (transaction.paymentMode?.toLowerCase().includes('online')) {
        throw new HttpException(403, 'Online transactions cannot be deleted');
      }

      await transaction.update({ isDeleted: 1 });
      await this.updateOrderPaymentStatus(transaction.orderId!);

      return { message: 'Payment transaction deleted successfully' };
    } catch (error: any) {
      throw new HttpException(500, `Failed to delete payment transaction: ${error.message}`);
    }
  }

  // Sum credits and debits for a specific order
  public async getPaymentReceivedByOrderId(orderId: number): Promise<number> {
    try {
      const creditSum = await PaymentTransactions.sum('amount', {
        where: { orderId, transactionCredit: 1, isDeleted: 0 },
      });

      const debitSum = await PaymentTransactions.sum('amount', {
        where: { orderId, transactionCredit: 0, isDeleted: 0 },
      });

      return (creditSum ?? 0) - (debitSum ?? 0);
    } catch (error: any) {
      throw new HttpException(500, `Failed to compute payment received: ${error.message}`);
    }
  }

  // Update the payment status of an order based on its transactions
  private async updateOrderPaymentStatus(orderId: number): Promise<void> {
    try {
      const order = await OrderList.findByPk(orderId);
      if (!order) throw new HttpException(404, 'Order not found');

      const totalReceived = await this.getPaymentReceivedByOrderId(orderId);

      let paymentStatus: string;

      // Payment status logic: check the payment received against the advance amount
      if (totalReceived >= (order.advanceTokenCost ?? 0)) {
        paymentStatus = 'paid'; // Mark as paid if received amount is equal or greater than the advance
      } else if (totalReceived > 0) {
        paymentStatus = 'advance payment pending'; // Partial payment received
      } else {
        paymentStatus = 'payment pending'; // No payment received
      }

      // Update the payment status of the order
      await order.update({ paymentStatus });
    } catch (error: any) {
      throw new HttpException(500, `Failed to update order payment status: ${error.message}`);
    }
  }
}
