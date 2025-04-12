// src/repositories/orderrequestforcancellationlist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import OrderRequestForCancellationList from '@/models/orderrequestforcancellationlist';
import OrderList from '@/models/OrderList';
import Location from '@/models/location';
import {
  CreateOrderRequestForCancellationDto,
  UpdateOrderRequestForCancellationDto,
} from '@/dtos/orderrequestforcancellationlist.dto';
import { SequelizeConnection } from '../models/sequelize';

type CancellationStatus = 'Requested' | 'Approved' | 'Rejected' | 'Processed';

@Service()
export class OrderRequestForCancellationListRepository {
  // Fetch all cancellation requests with optional filters
  public async getAllCancellationRequests(
    orderId?: number,
    active?: boolean,
    status?: string
  ): Promise<OrderRequestForCancellationList[]> {
    try {
      const queryOptions: any = {
        include: [{ model: OrderList }, { model: Location }],
        where: { isDeleted: false },
      };

      if (orderId !== undefined) queryOptions.where.orderId = orderId;
      if (active !== undefined) queryOptions.where.active = active;
      if (status) queryOptions.where.status = status;

      return await OrderRequestForCancellationList.findAll(queryOptions);
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving cancellation requests: ${error.message}`);
    }
  }

  // Fetch a single request by ID
  public async getCancellationRequestById(id: number): Promise<OrderRequestForCancellationList> {
    try {
      const request = await OrderRequestForCancellationList.findByPk(id, {
        include: [OrderList, Location],
      });

      if (!request || request.isDeleted) {
        throw new HttpException(404, 'Cancellation request not found');
      }

      return request;
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving cancellation request: ${error.message}`);
    }
  }

  // Fetch requests by location
  public async getCancellationRequestsByLocationId(locationId: number): Promise<OrderRequestForCancellationList[]> {
    try {
      return await OrderRequestForCancellationList.findAll({
        where: {
          locationId,
          isDeleted: false,
          status: ['Requested', 'Processed'], // Only open/pending requests
        },
        include: [OrderList, Location],
        order: [['updatedAt', 'DESC']], // Optional: most recent first
      });
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving requests by location: ${error.message}`);
    }
  }
  

  // Create a new request with default status "Requested"
  public async createCancellationRequest(
    data: CreateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationList> {
    try {
      return await OrderRequestForCancellationList.create({
        ...data,
        status: 'Requested',
      });
    } catch (error: any) {
      throw new HttpException(500, `Error creating cancellation request: ${error.message}`);
    }
  }

  // Update request by ID
  public async updateCancellationRequestById(
    id: number,
    data: UpdateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationList> {
    try {
      const request = await this.getCancellationRequestById(id);
      return await request.update(data);
    } catch (error: any) {
      throw new HttpException(500, `Error updating cancellation request: ${error.message}`);
    }
  }

  // Update only the status of a cancellation request
  // Update only the status of a cancellation request
// Update only the status of a cancellation request (allow any status change)
public async updateCancellationRequestStatus(
  id: number,
  newStatus: CancellationStatus
): Promise<OrderRequestForCancellationList> {
  try {
    const request = await this.getCancellationRequestById(id);

    // Remove restriction to allow any status transition
    return await request.update({ status: newStatus, reviewedAt: new Date() });
  } catch (error: any) {
    throw new HttpException(500, `Error updating request status: ${error.message}`);
  }
}



  // Soft delete a cancellation request
  public async deleteCancellationRequestById(id: number): Promise<{ message: string }> {
    try {
      const request = await this.getCancellationRequestById(id);
      await request.update({ isDeleted: true });
      return { message: 'Cancellation request deleted successfully (soft delete)' };
    } catch (error: any) {
      throw new HttpException(500, `Error deleting cancellation request: ${error.message}`);
    }
  }

  // Approve cancellation request and cancel the order in a transaction
 // Approve cancellation request and cancel the order in a transaction
public async approveCancellationRequest(id: number, orderId: number): Promise<void> {
  const transaction = await SequelizeConnection.getSequelize().transaction();
  try {
    const request = await this.getCancellationRequestById(id);

    // Removed check: if (request.status !== 'Requested') { ... }

    await OrderRequestForCancellationList.update(
      {
        status: 'Approved',
        reviewedAt: new Date(),
      },
      { where: { id }, transaction }
    );

    await OrderList.update(
      {
        orderStatus: 'Cancelled',
      },
      { where: { id: orderId }, transaction }
    );

    await transaction.commit();
  } catch (error: any) {
    await transaction.rollback();
    throw new HttpException(500, `Error approving cancellation request: ${error.message}`);
  }
}


  // Reject cancellation request
  // Reject cancellation request
public async rejectCancellationRequest(id: number): Promise<void> {
  try {
    const request = await this.getCancellationRequestById(id);

    // Removed check: if (request.status !== 'Requested') { ... }

    await request.update({
      status: 'Rejected',
      reviewedAt: new Date(),
    });
  } catch (error: any) {
    throw new HttpException(500, `Error rejecting cancellation request: ${error.message}`);
  }
}

  // Get all closed (approved or rejected) cancellation requests for a specific location
  public async getClosedCancellationRequestsByLocationId(locationId: number): Promise<OrderRequestForCancellationList[]> {
    try {
      return await OrderRequestForCancellationList.findAll({
        where: {
          locationId,
          isDeleted: false,
          status: ['Approved', 'Rejected'], // status in ['Approved', 'Rejected']
        },
        include: [OrderList, Location],
        order: [['updatedAt', 'DESC']], // Optional: newest first
      });
    } catch (error: any) {
      throw new HttpException(500, `Error retrieving closed requests: ${error.message}`);
    }
  }

}
