import { Schema } from 'ajv';

export const loginResponseSchema: Schema = {
  type: 'object',
  required: ['token', 'userId'],
  properties: {
    token: { type: 'string', minLength: 10 },
    userId: { type: 'string', minLength: 1 },
    expiresIn: { type: 'number', minimum: 1 },
  },
  additionalProperties: true,
};

export const userProfileSchema: Schema = {
  type: 'object',
  required: ['id', 'username'],
  properties: {
    id: { type: 'string' },
    username: { type: 'string' },
    email: { type: 'string', format: 'email' },
    role: { type: 'string', enum: ['user', 'admin', 'moderator'] },
  },
  additionalProperties: true,
};

export const errorResponseSchema: Schema = {
  type: 'object',
  required: ['message'],
  properties: {
    message: { type: 'string' },
    code: { type: 'string' },
    status: { type: 'number' },
  },
};
