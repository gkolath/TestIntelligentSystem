import { AxiosResponse } from 'axios';
import { BaseApiClient } from './base.client';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl: string;
}

export interface ProductsResponse {
  data: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export class ProductsClient extends BaseApiClient {
  async getProducts(params?: { page?: number; pageSize?: number; category?: string }): Promise<AxiosResponse<ProductsResponse>> {
    return this.get<ProductsResponse>('/products', { params });
  }

  async getProduct(id: string): Promise<AxiosResponse<Product>> {
    return this.get<Product>(`/products/${id}`);
  }

  async searchProducts(query: string): Promise<AxiosResponse<ProductsResponse>> {
    return this.get<ProductsResponse>('/products/search', { params: { q: query } });
  }
}
