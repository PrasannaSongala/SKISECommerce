//src/services/homepage.service.ts

import { Service } from 'typedi';
import { TestimonialsRepository } from '@/repositories/testimonials.repository';
import { CustomersRepository } from '@/repositories/customers.repository';
import { ProductListRepository } from '@/repositories/productlist.repository';
import { CategoryTypeRepository } from '@/repositories/categorytypes.repository';  // Import CategoryTypeRepository
import { HomepageDTO } from '@/dtos/homepage.dto';
import { HttpException } from '../exceptions/HttpException';

@Service()
export class HomepageService {
  constructor(
    private readonly testimonialsRepository: TestimonialsRepository,
    private readonly customersRepository: CustomersRepository,
    private readonly productListRepository: ProductListRepository,
    private readonly categoryTypeRepository: CategoryTypeRepository,  // Inject CategoryTypeRepository
  ) {}

  async getHomepageData(): Promise<HomepageDTO> {
    try {
      const testimonials = await this.testimonialsRepository.getAllTestimonials();
      const customers = await this.customersRepository.getAllCustomers();
      const productsResponse = await this.productListRepository.getAllProducts();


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

  private mapTestimonials(testimonials: { image_logo?: string; content?: string; name?: string; designation?: string }[]): HomepageDTO['locations'][0]['testimonials'] {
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

  private async mapProducts(products: { id: number; name: string; imageLink: string; categoryId: number; primaryRate: number }[]): Promise<HomepageDTO['locations'][0]['productlist']> {
    const mappedProductList: HomepageDTO['locations'][0]['productlist'] = {};
  
    for (const product of products) {
      const categoryId = product.categoryId.toString();  // Using categoryId directly as the key
      if (!mappedProductList[categoryId]) {
        mappedProductList[categoryId] = [];
      }
  
      mappedProductList[categoryId].push({
        id: product.id,
        images: product.imageLink ? [product.imageLink] : [],
        name: product.name ?? 'Unnamed Product',
        primaryRate: product.primaryRate ?? 0,
      });
    }
  
    return mappedProductList;
  }
  
  }

