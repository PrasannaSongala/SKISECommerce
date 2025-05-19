// src/services/homepage.service.ts

import { Service } from 'typedi';
import { TestimonialsRepository } from '@/repositories/testimonials.repository';
import { CustomersRepository } from '@/repositories/customers.repository';
import { HomepageAssetRepository } from '@/repositories/homepageasset.repository';
import { HomepageDTO } from '@/dtos/homepage.dto';
import { CreateHomepageAssetDto, UpdateHomepageAssetDto } from '@/dtos/homepage-asset.dto';
import { HttpException } from '@/exceptions/HttpException';
import HomepageAsset from '@/models/homepage_assets';

@Service()
export class HomepageService {
  constructor(
    private readonly testimonialsRepository: TestimonialsRepository,
    private readonly customersRepository: CustomersRepository,
    private readonly homepageAssetRepository: HomepageAssetRepository,
  ) {}

  // Fetch homepage main data (testimonials + customers + logo + locations)
  async getHomepageData(): Promise<HomepageDTO> {
    try {
      const testimonials = await this.testimonialsRepository.getAllTestimonials();
      const customers = await this.customersRepository.getAllCustomers();

      const homepageData: HomepageDTO = {
        id: '1',
        logo: ['https://srikanya2024.web.app/assets/logo.png'],
        locations: [
          {
            testimonials: this.mapTestimonials(testimonials),
            customers: this.mapCustomers(customers),
          },
        ],
      };

      return homepageData;
    } catch (error: any) {
      console.error('Error retrieving homepage data:', error);
      throw new HttpException(500, `Failed to fetch homepage data: ${error.message}`);
    }
  }

  // ======= Homepage Asset Methods =======

  async getAssetsBySection(section: string): Promise<HomepageAsset[]> {
    try {
      return await this.homepageAssetRepository.getAssetsBySection(section);
    } catch (error: any) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(500, `Error retrieving assets for section ${section}: ${error.message}`);
    }
  }

  async getAllAssets(): Promise<HomepageAsset[]> {
    try {
      return await this.homepageAssetRepository.getAllAssets();
    } catch (error: any) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(500, `Error retrieving all assets: ${error.message}`);
    }
  }

  async createAsset(createDto: CreateHomepageAssetDto): Promise<HomepageAsset> {
    try {
      return await this.homepageAssetRepository.createAsset(createDto);
    } catch (error: any) {
      throw new HttpException(500, `Error creating asset: ${error.message}`);
    }
  }

  async updateAsset(id: number, updateDto: UpdateHomepageAssetDto): Promise<HomepageAsset> {
    try {
      return await this.homepageAssetRepository.updateAsset(id, updateDto);
    } catch (error: any) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(500, `Error updating asset with ID ${id}: ${error.message}`);
    }
  }

  async deleteAsset(id: number): Promise<{ message: string }> {
    try {
      return await this.homepageAssetRepository.deleteAsset(id);
    } catch (error: any) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(500, `Error deleting asset with ID ${id}: ${error.message}`);
    }
  }

  // ======= Private mapping helpers =======

  private mapTestimonials(
    testimonials: { image_logo?: string; content?: string; name?: string; designation?: string }[],
  ): HomepageDTO['locations'][0]['testimonials'] {
    return testimonials.map(t => ({
      image_logo: t.image_logo ?? '',
      content: t.content ?? '',
      name: t.name ?? 'Anonymous',
      designation: t.designation ?? '',
    }));
  }

  private mapCustomers(customers: { image?: string; name?: string }[]): HomepageDTO['locations'][0]['customers'] {
    return customers.map(c => ({
      image: c.image ?? '',
      name: c.name ?? 'Unknown',
    }));
  }
}
