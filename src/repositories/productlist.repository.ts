// src/repositories/productlist.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import ProductList from '@/models/productlist';
import CategoryTypes from '@/models/categorytypes';
import BrandList from '@/models/brandlist';
import InventoryList from '@/models/inventorylist';
import Locations from '@/models/location';
import { Op } from 'sequelize';

@Service()
export class ProductListRepository {
  public async getAllProducts(
    locationId?: number,
    categoryId?: number,
    brandId?: number,
    isActive?: boolean,
    searchQuery?: string,
  ): Promise<ProductList[]> {
    try {
      const whereConditions: any = { 
        isDeleted: false, 
        isDisabled: false 
      };

      // Add optional filters
      if (locationId) whereConditions.locationId = locationId;
      if (categoryId) whereConditions.categoryId = categoryId;
      if (brandId) whereConditions.brandId = brandId;

      // Active/inactive filter (default: active)
      whereConditions.isDisabled = typeof isActive === 'undefined' ? false : !isActive;

      // Search by name or description
      if (searchQuery) {
        whereConditions[Op.or] = [
          { name: { [Op.like]: `%${searchQuery}%` } },
          { description: { [Op.like]: `%${searchQuery}%` } }
        ];
      }

      // Fetch all matching products
      const products = await ProductList.findAll({
        where: whereConditions,
        attributes: [
          'id', 'name', 'imageLink', 'description', 'primaryRate', 'cgstPercent', 'igstPercent', 'sgstPercent',
          'conversionRatio', 'hsnCode', 'isDeleted', 'isDisabled', 'createdAt', 'updatedAt',
          'categoryId', 'brandId', 'inventoryId', 'locationId',
          'Rodprice', 'length', 'breadth', 'height', 'thickness', 'diameter', 'grade', 'angle', 'shape'
        ],
        include: [
          {
            model: CategoryTypes,
            attributes: [['id', 'categoryId'], 'type', 'name'],
            where: { isDisabled: false },
            required: false // LEFT JOIN
          },
          {
            model: BrandList,
            attributes: [['id', 'brandId'], ['name', 'brandName']],
            where: { isDisabled: false },
            required: false // LEFT JOIN
          },
          
        ],
        raw: true,
        nest: true
      });

      return products;
    } catch (error) {
      throw new HttpException(500, `Error retrieving products: ${error.message}`);
    }
  }
  
  
  // Get a single product by its ID
  public async getProductById(productId: number): Promise<ProductList | null> {
    try {
      return await ProductList.findOne({
        where: { id: productId, isDeleted: false },
        attributes: [
          'id', 'name', 'imageLink', 'description', 'primaryRate', 'cgstPercent', 'igstPercent', 'sgstPercent', 'conversionRatio',
          'hsnCode', 'isDeleted', 'isDisabled', 'createdAt', 'updatedAt', 'categoryId', 'brandId', 'inventoryId',
          'locationId', 'Rodprice', 'length', 'breadth', 'height', 'thickness', 'diameter', 'grade', 'angle', 'shape'
        ],
        include: [
          { model: CategoryTypes, attributes: [['id', 'categoryId'], 'type', 'name'] },
          { model: BrandList, attributes: [['id', 'brandId'], ['name', 'brandName']] },
          { model: InventoryList, attributes: [['id', 'inventoryId'], ['name', 'inventoryName']] },
          { model: Locations, attributes: [['id', 'locationId'], ['name', 'locationName'], ['city', 'locationCity']] }
        ],
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving product with ID ${productId}: ${error.message}`);
    }
  }
  
  // Create a new product
  public async createProduct(createProductDto: any): Promise<ProductList> {
    try {
      return await ProductList.create(createProductDto);
    } catch (error) {
      throw new HttpException(500, `Error creating product: ${error.message}`);
    }
  }

  // Update an existing product by ID
  public async updateProductById(productId: number, updateProductDto: any): Promise<ProductList | null> {
    try {
      const product = await this.getProductById(productId);
      if (!product) return null;

      // Update the product with the new values, including isDisabled if provided
      await product.update(updateProductDto);

      // Return the updated product
      return product;
    } catch (error) {
      throw new HttpException(500, `Error updating product with ID ${productId}: ${error.message}`);
    }
  }
  
  // Soft delete a product by ID (only if inactive)
  public async deleteProductById(productId: number): Promise<boolean> {
    try {
      const product = await this.getProductById(productId);
      if (!product) return false;
      if (!product.isDisabled) {
        throw new HttpException(400, 'Only inactive products can be deleted.');
      }
      await product.update({ isDeleted: true });
      return true;
    } catch (error) {
      throw new HttpException(500, `Error deleting product with ID ${productId}: ${error.message}`);
    }
  }
}
