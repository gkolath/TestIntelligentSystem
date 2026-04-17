/**
 * Products API Tests
 * Tags: @smoke @api @product
 */
import { describe, it, expect, beforeAll } from '@jest/globals';
import { ProductsClient } from '../../clients/products.client';
import { validateSchema } from '../../../../utils/schema-validator';
import { productSchema, productsListSchema } from '../../schemas/product.schema';
import { config } from '../../../../config/environments';

describe('@smoke @api @product — Products API', () => {
  let client: ProductsClient;

  beforeAll(() => {
    client = new ProductsClient(config.mockBaseUrl || config.apiBaseUrl);
  });

  describe('GET /products', () => {
    it('should return a paginated list of products', async () => {
      const res = await client.getProducts({ page: 1, pageSize: 10 });

      expect(res.status).toBe(200);
      validateSchema(res.data, productsListSchema, 'products-list');
      expect(Array.isArray(res.data.data)).toBe(true);
    });

    it('should return products with valid price (non-negative)', async () => {
      const res = await client.getProducts();
      res.data.data.forEach(p => {
        expect(p.price).toBeGreaterThanOrEqual(0);
      });
    });

    it('should filter by category', async () => {
      const res = await client.getProducts({ category: 'bags' });
      expect(res.status).toBe(200);
      res.data.data.forEach(p => {
        expect(p.category.toLowerCase()).toBe('bags');
      });
    });

    it('should respect pageSize param', async () => {
      const res = await client.getProducts({ pageSize: 3 });
      expect(res.data.data.length).toBeLessThanOrEqual(3);
    });
  });

  describe('GET /products/:id', () => {
    it('should return a single product matching schema', async () => {
      // Use first product from list to get a valid ID
      const listRes = await client.getProducts({ pageSize: 1 });
      const productId = listRes.data.data[0]?.id;

      if (!productId) {
        console.warn('No products in catalog — skipping individual product test');
        return;
      }

      const res = await client.getProduct(productId);
      expect(res.status).toBe(200);
      validateSchema(res.data, productSchema, 'product');
      expect(res.data.id).toBe(productId);
    });

    it('should return 404 for unknown product id', async () => {
      try {
        await client.getProduct('non-existent-id-xyz');
        throw new Error('Expected 404');
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status: number } };
        expect(axiosErr.response?.status).toBe(404);
      }
    });
  });

  describe('GET /products/search', () => {
    it('should return matching products for query', async () => {
      const res = await client.searchProducts('backpack');
      expect(res.status).toBe(200);
      validateSchema(res.data, productsListSchema, 'search-results');
    });

    it('should return empty results for no-match query', async () => {
      const res = await client.searchProducts('xyznonexistentproduct12345');
      expect(res.status).toBe(200);
      expect(res.data.data.length).toBe(0);
    });
  });
});
