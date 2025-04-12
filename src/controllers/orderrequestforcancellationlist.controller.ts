//src/controllers/orderrequestforcancellationlist.controller.ts

import {
  JsonController,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Param,
  Body,
  UseBefore,
  QueryParam,
} from 'routing-controllers';
import { OpenAPI } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { OrderRequestForCancellationListService } from '@/services/orderrequestforcancellationlist.service';
import {
  CreateOrderRequestForCancellationDto,
  UpdateOrderRequestForCancellationDto,
  OrderRequestForCancellationResponseDto,
} from '@/dtos/orderrequestforcancellationlist.dto';
import { validationMiddleware } from '@/middlewares/validation.middleware';
import { HttpException } from '@/exceptions/HttpException';

@Service()
@JsonController('/orderrequestforcancellationlist')
@OpenAPI({ tags: ['OrderRequestForCancellation'] })
export class OrderRequestForCancellationListController {
  constructor(
    private readonly orderRequestForCancellationListService: OrderRequestForCancellationListService
  ) {}

  @Get('')
  @OpenAPI({
    summary: 'Get all order cancellation requests',
    description: 'Retrieve all cancellation requests with optional filters: orderId, active, and status.',
  })
  async getAll(
    @QueryParam('orderId') orderId?: number,
    @QueryParam('active') active?: boolean,
    @QueryParam('status') status?: string
  ): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
    try {
      return await this.orderRequestForCancellationListService.findAll(orderId, active, status);
    } catch (error) {
      console.error('[Controller] Failed to fetch cancellation requests:', error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Get('/:id')
  @OpenAPI({
    summary: 'Get cancellation request by ID',
    description: 'Returns detailed cancellation request data by its ID.',
  })
  async getById(@Param('id') id: number): Promise<OrderRequestForCancellationResponseDto> {
    try {
      return await this.orderRequestForCancellationListService.getCancellationRequestById(id);
    } catch (error) {
      console.error(`[Controller] Failed to fetch request ID ${id}:`, error.message, error.stack);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  @Get('/location/:locationId')
@OpenAPI({
  summary: 'Get open cancellation requests by location ID',
  description: `Fetches all open (status: "Requested" or "Processed") cancellation requests 
  for a given location ID. Requests that are soft-deleted (isDeleted = true) are excluded.`,
  parameters: [
    {
      name: 'locationId',
      in: 'path',
      required: true,
      schema: { type: 'integer', example: 1 },
    },
  ],
  responses: {
    200: {
      description: 'List of cancellation requests for the given location',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              cancellationRequests: {
                type: 'array',
                items: { $ref: '#/components/schemas/OrderRequestForCancellationResponseDto' },
              },
            },
          },
        },
      },
    },
    500: {
      description: 'Server error',
    },
  },
})
async getByLocation(
  @Param('locationId') locationId: number
): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
  try {
    return await this.orderRequestForCancellationListService.getCancellationRequestsByLocationId(locationId);
  } catch (error: any) {
    console.error(`[Controller] Failed to fetch requests for location ${locationId}:`, error.message, error.stack);
    throw new HttpException(500, error.message);
  }
}


  @Post('')
  @UseBefore(validationMiddleware(CreateOrderRequestForCancellationDto))
  @OpenAPI({
    summary: 'Create a new cancellation request',
    description: 'Creates a new order cancellation request and returns it.',
  })
  async create(
    @Body() body: CreateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      return await this.orderRequestForCancellationListService.createCancellationRequest(body);
    } catch (error) {
      console.error('[Controller] Failed to create cancellation request:', error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Put('/:id')
  @UseBefore(validationMiddleware(UpdateOrderRequestForCancellationDto))
  @OpenAPI({
    summary: 'Update an existing cancellation request',
    description: 'Updates the cancellation request with the given ID.',
  })
  async update(
    @Param('id') id: number,
    @Body() body: UpdateOrderRequestForCancellationDto
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      return await this.orderRequestForCancellationListService.updateCancellationRequestById(id, body);
    } catch (error) {
      console.error(`[Controller] Failed to update request ID ${id}:`, error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Patch('/:id/status')
  @OpenAPI({
    summary: 'Update cancellation request status',
    description: 'Updates the status of the cancellation request (e.g., Requested, Approved, Rejected, Processed).',
  })
  async updateStatus(
    @Param('id') id: number,
    @Body() body: { status: 'Requested' | 'Approved' | 'Rejected' | 'Processed' }
  ): Promise<OrderRequestForCancellationResponseDto> {
    try {
      return await this.orderRequestForCancellationListService.updateCancellationRequestStatus(id, body.status);
    } catch (error) {
      console.error(`[Controller] Failed to update status for request ID ${id}:`, error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Patch('/:id/approve/:orderId')
  @OpenAPI({
    summary: 'Approve a cancellation request',
    description: 'Approves the cancellation request and cancels the related order.',
  })
  async approveCancellationRequest(
    @Param('id') id: number,
    @Param('orderId') orderId: number
  ): Promise<{ message: string }> {
    try {
      return await this.orderRequestForCancellationListService.approveCancellationRequest(id, orderId);
    } catch (error) {
      console.error(`[Controller] Failed to approve cancellation request ID ${id}:`, error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Patch('/:id/reject')
  @OpenAPI({
    summary: 'Reject a cancellation request',
    description: 'Rejects the cancellation request.',
  })
  async rejectCancellationRequest(@Param('id') id: number): Promise<{ message: string }> {
    try {
      return await this.orderRequestForCancellationListService.rejectCancellationRequest(id);
    } catch (error) {
      console.error(`[Controller] Failed to reject cancellation request ID ${id}:`, error.message, error.stack);
      throw new HttpException(500, error.message);
    }
  }

  @Delete('/:id')
  @OpenAPI({
    summary: 'Delete a cancellation request',
    description: 'Deletes the cancellation request with the given ID.',
  })
  async delete(@Param('id') id: number): Promise<{ message: string }> {
    try {
      return await this.orderRequestForCancellationListService.deleteCancellationRequestById(id);
    } catch (error) {
      console.error(`[Controller] Failed to delete request ID ${id}:`, error.message, error.stack);
      throw new HttpException(error.status || 500, error.message);
    }
  }

  @Get('/location/:locationId/closed')
@OpenAPI({
  summary: 'Get closed (processed) cancellation requests by location ID',
  description: 'Returns only processed/closed cancellation requests filtered by the given location ID.',
})
async getClosedCancellationRequestsByLocationId(
  @Param('locationId') locationId: number
): Promise<{ cancellationRequests: OrderRequestForCancellationResponseDto[] }> {
  try {
    return await this.orderRequestForCancellationListService.getClosedCancellationRequestsByLocationId(locationId);
  } catch (error) {
    console.error(`[Controller] Failed to fetch closed requests for location ${locationId}:`, error.message, error.stack);
    throw new HttpException(500, error.message);
  }
}

}
