// src/services/paymentTransactions.service.ts

import { Service } from 'typedi';
import { PaymentTransactionsRepository } from '@/repositories/paymentTransactions.repository';
import { HttpException } from '@/exceptions/HttpException';
import { AutoMapperManager } from '@/mapper-profiles/mapper';
import {
  PaymentTransactionDto,
  CreatePaymentTransactionDto,
  UpdatePaymentTransactionDto,
  PaymentTransactionListResponseDto,
  PaymentTransactionResponseDto,
} from '@/dtos/paymenttransactions.dto';
import PaymentTransactions from '@/models/paymentTransactions';

@Service()
export class PaymentTransactionsService {
  constructor(
    private readonly paymentTransactionsRepository: PaymentTransactionsRepository,
    private readonly autoMapper: AutoMapperManager
  ) {}

  private mapPaymentTransaction(paymentTransaction: PaymentTransactions): PaymentTransactionResponseDto {
    return this.autoMapper.mapper.map(paymentTransaction, PaymentTransactions, PaymentTransactionResponseDto);
  }

  async findAll(
    orderId?: number,
    startDate?: string,
    endDate?: string,
    paymentModeId?: number
  ): Promise<{ paymentTransactions: PaymentTransactionResponseDto[] }> {
    try {
      const paymentTransactions = await this.paymentTransactionsRepository.getAllPaymentTransactions(
        orderId,
        startDate,
        endDate,
        paymentModeId
      );

      const paymentDtos = paymentTransactions.map(transaction => this.mapPaymentTransaction(transaction));
      return { paymentTransactions: paymentDtos };
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving payment transactions: ${error.message}`);
    }
  }

  async getPaymentTransactionById(paymentTransactionId: number): Promise<PaymentTransactionResponseDto> {
    try {
      const paymentTransaction = await this.paymentTransactionsRepository.getPaymentTransactionById(paymentTransactionId);
      return this.mapPaymentTransaction(paymentTransaction);
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving payment transaction: ${error.message}`);
    }
  }

  async createPaymentTransaction(createPaymentDto: CreatePaymentTransactionDto): Promise<{
    paymentTransaction: PaymentTransactionResponseDto;
    paymentReceived: number;
  }> {
    try {
      const newTransaction = await this.paymentTransactionsRepository.createPaymentTransaction(createPaymentDto);
      const paymentReceived = await this.paymentTransactionsRepository.getPaymentReceivedByOrderId(createPaymentDto.orderId);
      return {
        paymentTransaction: this.mapPaymentTransaction(newTransaction),
        paymentReceived,
      };
    } catch (error: any) {
      throw new HttpException(500, `Error creating payment transaction: ${error.message}`);
    }
  }

  async updatePaymentTransactionById(
  paymentTransactionId: number,
  updatePaymentDto: UpdatePaymentTransactionDto,
  username?: string 
): Promise<{
  paymentTransaction: PaymentTransactionResponseDto;
  paymentReceived: number;
}> {
  try {
    const updatedTransaction = await this.paymentTransactionsRepository.updatePaymentTransactionById(
      paymentTransactionId,
      updatePaymentDto,
      username 
    );

    const paymentReceived = await this.paymentTransactionsRepository.getPaymentReceivedByOrderId(updatedTransaction.orderId!);

    return {
      paymentTransaction: this.mapPaymentTransaction(updatedTransaction),
      paymentReceived,
    };
  } catch (error: any) {
    throw new HttpException(500, `Error updating payment transaction: ${error.message}`);
  }
}


  async deletePaymentTransactionById(paymentTransactionId: number): Promise<{
    message: string;
    paymentReceived: number;
  }> {
    try {
      const transaction = await this.paymentTransactionsRepository.getPaymentTransactionById(paymentTransactionId);
      const result = await this.paymentTransactionsRepository.deletePaymentTransactionById(paymentTransactionId);
      const paymentReceived = await this.paymentTransactionsRepository.getPaymentReceivedByOrderId(transaction.orderId!);
      return {
        ...result,
        paymentReceived,
      };
    } catch (error: any) {
      throw new HttpException(500, `Error deleting payment transaction: ${error.message}`);
    }
  }

  async getPaymentReceivedByOrderId(orderId: number): Promise<{ paymentReceived: number }> {
    try {
      const paymentReceived = await this.paymentTransactionsRepository.getPaymentReceivedByOrderId(orderId);
      return { paymentReceived };
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving payment received for order ${orderId}: ${error.message}`);
    }
  }
}
