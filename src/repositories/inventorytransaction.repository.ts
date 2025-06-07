//src/repositories/inventorytransaction.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import InventoryTransaction from '@/models/inventorytransaction';  
import Seller from '@/models/sellerlist';  
import Inventory from '@/models/inventorylist';  

@Service()
export class InventoryTransactionRepository {
  // Retrieve all inventory transactions
  public async getAllInventoryTransactions(): Promise<InventoryTransaction[]> {
    try {
      const transactions = await InventoryTransaction.findAll({
        include: [
          { model: Seller, as: 'seller' },
          { model: Inventory, as: 'inventory' },
        ],
      });
      return transactions;
    } catch (error) {
      throw new HttpException(500, `Error retrieving inventory transactions: ${error.message}`);
    }
  }

  // Get inventory transaction by ID
  public async getInventoryTransactionById(transactionId: number): Promise<InventoryTransaction> {
    try {
      const transaction = await InventoryTransaction.findByPk(transactionId, {
        include: [
          { model: Seller, as: 'seller' },
          { model: Inventory, as: 'inventory' },
        ],
      });
      if (!transaction) {
        throw new HttpException(404, 'Inventory transaction not found');
      }
      return transaction;
    } catch (error) {
      throw new HttpException(500, `Error retrieving inventory transaction: ${error.message}`);
    }
  }

  // Create a new inventory transaction
  public async createInventoryTransaction(createInventoryTransactionDto: any): Promise<InventoryTransaction> {
    try {
      const newTransaction = await InventoryTransaction.create(createInventoryTransactionDto);
      return newTransaction;
    } catch (error) {
      throw new HttpException(500, `Error creating inventory transaction: ${error.message}`);
    }
  }

  // Update an inventory transaction by ID
  public async updateInventoryTransactionById(transactionId: number, updateInventoryTransactionDto: any): Promise<InventoryTransaction> {
    try {
      const transaction = await this.getInventoryTransactionById(transactionId);
      const updatedTransaction = await transaction.update(updateInventoryTransactionDto);
      return updatedTransaction;
    } catch (error) {
      throw new HttpException(500, `Error updating inventory transaction: ${error.message}`);
    }
  }

  // Delete an inventory transaction by ID (soft delete)
  public async deleteInventoryTransactionById(transactionId: number): Promise<{ message: string }> {
    try {
      const transaction = await this.getInventoryTransactionById(transactionId);
      if (!transaction) {
        throw new HttpException(404, 'Inventory transaction not found');
      }

      // Soft delete logic (assuming the model includes an isDeleted field)
      await transaction.update({ isDeleted: true });  // You might want to add `isDeleted` in the model if not present

      return { message: 'Inventory transaction deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting inventory transaction: ${error.message}`);
    }
  }
  // Create multiple inventory transactions from bulk input
public async createBulkInventoryTransactions(payload: {
  sellerId: number;
  invoiceId: string;
  purchaseDate: Date;
  vehicleNumber?: string;
  transportationCost?: number;
  loadingCost?: number;
  unloadingCost?: number;
  sgstCost?: number;
  cgstCost?: number;
  igstCost?: number;
  otherCost?: number;
  inventoryList: {
    inventoryId: number;
    quantity: number;
    productCost: number;
  }[];
}): Promise<InventoryTransaction[]> {
  try {
    const {
      sellerId,
      invoiceId,
      purchaseDate,
      vehicleNumber,
      transportationCost = 0,
      loadingCost = 0,
      unloadingCost = 0,
      sgstCost = 0,
      cgstCost = 0,
      igstCost = 0,
      otherCost = 0,
      inventoryList,
    } = payload;

    const totalQuantity = inventoryList.reduce((sum, item) => sum + item.quantity, 0);
    if (totalQuantity === 0) throw new HttpException(400, 'Total quantity cannot be zero');

    const transactions: InventoryTransaction[] = [];

    for (const item of inventoryList) {
      const quantityRatio = item.quantity / totalQuantity;

      const transaction = await InventoryTransaction.create({
        sellerId,
        inventoryId: item.inventoryId,
        invoiceId,
        purchaseDate,
        vehicleNumber,
        quantity: item.quantity,
        remainingQuantity: item.quantity,
        productCost: item.productCost,
        transportationCost: +(transportationCost * quantityRatio).toFixed(2),
        loadingCost: +(loadingCost * quantityRatio).toFixed(2),
        unloadingCost: +(unloadingCost * quantityRatio).toFixed(2),
        sgstCost: +(sgstCost * quantityRatio).toFixed(2),
        cgstCost: +(cgstCost * quantityRatio).toFixed(2),
        igstCost: +(igstCost * quantityRatio).toFixed(2),
        otherCost: +(otherCost * quantityRatio).toFixed(2),
        totalCost: +(item.productCost + (transportationCost + loadingCost + unloadingCost + sgstCost + cgstCost + igstCost + otherCost) * quantityRatio).toFixed(2),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactions.push(transaction);
    }

    return transactions;
  } catch (error) {
    throw new HttpException(500, `Error creating bulk inventory transactions: ${error.message}`);
  }
}

}

