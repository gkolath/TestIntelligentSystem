import { AxiosResponse } from 'axios';
import { BaseApiClient } from './base.client';

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  itemCount: number;
}

export class CartClient extends BaseApiClient {
  async getCart(): Promise<AxiosResponse<Cart>> {
    return this.get<Cart>('/cart');
  }

  async addToCart(productId: string, quantity = 1): Promise<AxiosResponse<Cart>> {
    return this.post<Cart>('/cart/items', { productId, quantity });
  }

  async updateQuantity(productId: string, quantity: number): Promise<AxiosResponse<Cart>> {
    return this.put<Cart>(`/cart/items/${productId}`, { quantity });
  }

  async removeFromCart(productId: string): Promise<AxiosResponse<Cart>> {
    return this.delete<Cart>(`/cart/items/${productId}`);
  }

  async clearCart(): Promise<AxiosResponse<void>> {
    return this.delete<void>('/cart');
  }
}
