//src/repositories/homepageasset.repository.ts

import { Service } from 'typedi';
import HomepageAsset from '@/models/homepage_assets';
import { HttpException } from '@/exceptions/HttpException';
import { Op } from 'sequelize';
import { CreateHomepageAssetDto, UpdateHomepageAssetDto } from '@/dtos/homepage-asset.dto';

@Service()
export class HomepageAssetRepository {
  
  // Get all assets by section name, ordered by sort_order ASC
  public async getAssetsBySection(section: string): Promise<HomepageAsset[]> {
    try {
      const assets = await HomepageAsset.findAll({
        where: { section_name: { [Op.eq]: section } },
        order: [['sort_order', 'ASC']],
      });

      if (!assets.length) {
        throw new HttpException(404, `No assets found for section: ${section}`);
      }

      return assets;
    } catch (error: any) {
      throw new HttpException(500, `Error fetching assets: ${error.message}`);
    }
  }


  // NEW: Get all homepage assets without any filter, ordered by sort_order ASC
  public async getAllAssets(): Promise<HomepageAsset[]> {
    try {
      const assets = await HomepageAsset.findAll({
        order: [['sort_order', 'ASC']],
      });
      return assets;
    } catch (error: any) {
      throw new HttpException(500, `Error fetching all assets: ${error.message}`);
    }
  }

  // Create a new homepage asset
 public async createAsset(data: CreateHomepageAssetDto): Promise<HomepageAsset> {
  try {
    return await HomepageAsset.create({ ...data });
  } catch (error: any) {
    throw new HttpException(500, `Error creating asset: ${error.message}`);
  }
}


  // Update existing asset by ID
  public async updateAsset(id: number, data: UpdateHomepageAssetDto): Promise<HomepageAsset> {
    try {
      const asset = await HomepageAsset.findByPk(id);
      if (!asset) {
        throw new HttpException(404, `Asset with ID ${id} not found`);
      }
      const updatedAsset = await asset.update(data);
      return updatedAsset;
    } catch (error: any) {
      throw new HttpException(500, `Error updating asset: ${error.message}`);
    }
  }

  // Delete an asset by ID
  public async deleteAsset(id: number): Promise<{ message: string }> {
    try {
      const asset = await HomepageAsset.findByPk(id);
      if (!asset) {
        throw new HttpException(404, `Asset with ID ${id} not found`);
      }
      await asset.destroy();
      return { message: `Asset with ID ${id} deleted successfully` };
    } catch (error: any) {
      throw new HttpException(500, `Error deleting asset: ${error.message}`);
    }
  }
}
