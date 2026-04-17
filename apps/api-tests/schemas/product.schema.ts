import { Schema } from 'ajv';

export const productSchema: Schema = {
  type: 'object',
  required: ['id', 'name', 'price'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string', minLength: 1 },
    description: { type: 'string' },
    price: { type: 'number', minimum: 0 },
    category: { type: 'string' },
    inStock: { type: 'boolean' },
    imageUrl: { type: 'string' },
  },
};

export const productsListSchema: Schema = {
  type: 'object',
  required: ['data'],
  properties: {
    data: {
      type: 'array',
      items: productSchema,
    },
    total: { type: 'number' },
    page: { type: 'number' },
    pageSize: { type: 'number' },
  },
};
