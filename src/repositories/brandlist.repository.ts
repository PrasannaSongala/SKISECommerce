//src/repositories/brandlist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import { Op } from 'sequelize';
import brandlist from '@/models/brandlist';

@Service()
export class BrandRepository {
  // Retrieve all brands without pagination
  public async getAllBrands(): Promise<{ brands: brandlist[], totalCount: number }> {
    try {
      const brands = await brandlist.findAll();
      const totalCount = brands.length;

      return { brands, totalCount };
    } catch (error) {
      throw new HttpException(500, `Error retrieving brands: ${error.message}`);
    }
  }
  
  // Get brands by locationId
  public async getBrandsByLocation(locationId: number): Promise<brandlist[]> {
    try {
      const brands = await brandlist.findAll({
        where: { locationId: { [Op.eq]: locationId } },
      });

      if (!brands.length) {
        throw new HttpException(404, `No brands found for location ${locationId}`);
      }

      return brands;
    } catch (error) {
      throw new HttpException(500, `Error retrieving brands for location ${locationId}: ${error.message}`);
    }
  }

  // Get a brand by ID
  public async getBrandById(brandId: number): Promise<brandlist> {
    try {
      const brand = await brandlist.findByPk(brandId);
      if (!brand) {
        throw new HttpException(404, `Brand with ID ${brandId} not found`);
      }
      return brand;
    } catch (error) {
      throw new HttpException(500, `Error retrieving brand with ID ${brandId}: ${error.message}`);
    }
  }

  // Create a new brand
  public async createBrand(createBrandDto: any): Promise<brandlist> {
    try {
      const newBrand = await brandlist.create(createBrandDto);
      return newBrand;
    } catch (error) {
      throw new HttpException(500, `Error creating brand: ${error.message}`);
    }
  }

  // Update a brand by ID
  public async updateBrandById(brandId: number, updateBrandDto: any): Promise<brandlist> {
    try {
      const brand = await this.getBrandById(brandId); 
      return await brand.update(updateBrandDto);
    } catch (error) {
      throw new HttpException(500, `Error updating brand with ID ${brandId}: ${error.message}`);
    }
  }

  // Delete a brand by ID
  public async deleteBrandById(brandId: number): Promise<{ message: string }> {
    try {
      const brand = await this.getBrandById(brandId); 
      await brand.destroy();
      return { message: `Brand with ID ${brandId} deleted successfully` };  
    } catch (error) {
      throw new HttpException(500, `Error deleting brand with ID ${brandId}: ${error.message}`);
    }
  }
}
