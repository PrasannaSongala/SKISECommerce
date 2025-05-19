// src/controllers/homepage.controller.ts

import { JsonController, Get, Post, Put, Delete, Param, Body, UseBefore } from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import { HomepageService } from '@/services/homepage.service';
import { HomepageDTO } from '@/dtos/homepage.dto';
import { CreateHomepageAssetDto, UpdateHomepageAssetDto } from '@/dtos/homepage-asset.dto';
import { HttpException } from '../exceptions/HttpException';
import HomepageAsset from '@/models/homepage_assets';
import { validationMiddleware } from '@/middlewares/validation.middleware';

@JsonController('/homepage')
@Service()
export class HomepageController {
  constructor(private readonly homepageService: HomepageService) {}

  /**
   * @route GET /homepage/
   * @desc Fetch homepage data including locations, products, testimonials, and customers.
   */
  @Get('/')
  @OpenAPI({
    summary: 'Get homepage data',
    description: 'Returns the homepage data, including locations, products, testimonials, and customers.',
    responses: {
      '200': {
        description: 'Successfully retrieved homepage data',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/HomepageDTO' },
          },
        },
      },
      '500': {
        description: 'Internal server error',
      },
    },
  })
  @ResponseSchema(HomepageDTO)
  async getHomepageData(): Promise<HomepageDTO> {
    try {
      console.log('Fetching homepage data...');
      const data = await this.homepageService.getHomepageData();
      console.log('Homepage data fetched successfully:', data);
      return data;
    } catch (error: any) {
      console.error('Error in getHomepageData controller:', {
        message: error.message,
        stack: error.stack,
      });
      throw new HttpException(500, `Error retrieving homepage data: ${error.message}`);
    }
  }

  // ====== Homepage Assets Endpoints ======

  @Get('/assets/section/:section')
  @OpenAPI({
    summary: 'Get homepage assets by section',
    description: 'Returns a list of homepage assets filtered by section name',
  })
  async getAssetsBySection(@Param('section') section: string): Promise<HomepageAsset[]> {
    try {
      return await this.homepageService.getAssetsBySection(section);
    } catch (error: any) {
      console.error(`Error fetching homepage assets for section ${section}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `No assets found for section: ${section}`);
      }
      throw new HttpException(500, `Error retrieving assets: ${error.message}`);
    }
  }

  @Get('/assets')
  @OpenAPI({
    summary: 'Get all homepage assets',
    description: 'Returns a list of all homepage assets',
  })
  async getAllAssets(): Promise<HomepageAsset[]> {
    try {
      return await this.homepageService.getAllAssets();
    } catch (error: any) {
      console.error('Error fetching all homepage assets:', error);
      throw new HttpException(500, `Error retrieving assets: ${error.message}`);
    }
  }

  @Post('/assets')
  @UseBefore(validationMiddleware(CreateHomepageAssetDto))
  @OpenAPI({
    summary: 'Create a new homepage asset',
    description: 'Creates a new homepage asset and returns its details',
  })
  async createAsset(@Body() createDto: CreateHomepageAssetDto): Promise<HomepageAsset> {
    try {
      return await this.homepageService.createAsset(createDto);
    } catch (error: any) {
      console.error('Error creating homepage asset:', error);
      throw new HttpException(500, `Error creating asset: ${error.message}`);
    }
  }

  @Put('/assets/:id')
  @UseBefore(validationMiddleware(UpdateHomepageAssetDto))
  @OpenAPI({
    summary: 'Update a homepage asset',
    description: 'Updates details of a homepage asset by its ID',
  })
  async updateAsset(
    @Param('id') id: number,
    @Body() updateDto: UpdateHomepageAssetDto
  ): Promise<HomepageAsset> {
    try {
      return await this.homepageService.updateAsset(id, updateDto);
    } catch (error: any) {
      console.error(`Error updating homepage asset with ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Asset with ID ${id} not found`);
      }
      throw new HttpException(500, `Error updating asset: ${error.message}`);
    }
  }

  @Delete('/assets/:id')
  @OpenAPI({
    summary: 'Delete a homepage asset',
    description: 'Deletes a homepage asset by its ID',
  })
  async deleteAsset(@Param('id') id: number): Promise<{ message: string }> {
    try {
      return await this.homepageService.deleteAsset(id);
    } catch (error: any) {
      console.error(`Error deleting homepage asset with ID ${id}:`, error);
      if (error.status === 404) {
        throw new HttpException(404, `Asset with ID ${id} not found`);
      }
      throw new HttpException(500, `Error deleting asset: ${error.message}`);
    }
  }
}
