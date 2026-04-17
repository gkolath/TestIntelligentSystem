/**
 * Auth API Tests
 * Tags: @smoke @critical @api @auth
 *
 * Tests the authentication API using the AuthClient.
 * Validates both happy paths and error scenarios.
 * Uses WireMock stubs for isolation from live backend.
 */
import { describe, it, expect, beforeAll } from '@jest/globals';
import { AuthClient } from '../../clients/auth.client';
import { validateSchema } from '../../../../utils/schema-validator';
import { loginResponseSchema, errorResponseSchema } from '../../schemas/auth.schema';
import { config } from '../../../../config/environments';
import { UserFactory } from '../../../../data/factories/user.factory';

describe('@smoke @critical @api @auth — Authentication API', () => {
  let client: AuthClient;
  const standardUser = UserFactory.standardUser();

  beforeAll(() => {
    // Point to mock server for isolated API contract testing
    client = new AuthClient(config.mockBaseUrl || config.apiBaseUrl);
  });

  describe('POST /auth/login — Happy Path', () => {
    it('should return a valid token for correct credentials', async () => {
      const res = await client.login({
        username: standardUser.username,
        password: standardUser.password,
      });

      expect(res.status).toBe(200);
      validateSchema(res.data, loginResponseSchema, 'login-response');
      expect(res.data.token).toBeTruthy();
      expect(res.data.userId).toBeTruthy();
    });

    it('should return token with a reasonable expiry', async () => {
      const res = await client.login({
        username: standardUser.username,
        password: standardUser.password,
      });

      expect(res.data.expiresIn).toBeGreaterThan(60); // at least 1 minute
    });

    it('should set auth header and fetch profile successfully', async () => {
      const loginRes = await client.login({
        username: standardUser.username,
        password: standardUser.password,
      });

      client.setAuthToken(loginRes.data.token);
      const profileRes = await client.getProfile();

      expect(profileRes.status).toBe(200);
      expect(profileRes.data.username).toBe(standardUser.username);
    });
  });

  describe('POST /auth/login — Error Scenarios', () => {
    it('should return 401 for wrong password', async () => {
      try {
        await client.login({ username: standardUser.username, password: 'wrong_password' });
        throw new Error('Expected 401 but request succeeded');
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status: number; data: unknown } };
        expect(axiosErr.response?.status).toBe(401);
        validateSchema(axiosErr.response?.data, errorResponseSchema, 'error-response');
      }
    });

    it('should return 401 for non-existent user', async () => {
      try {
        await client.login({ username: 'no_such_user', password: 'any_password' });
        throw new Error('Expected 401');
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status: number } };
        expect(axiosErr.response?.status).toBe(401);
      }
    });

    it('should return 400 for missing username', async () => {
      try {
        await client.login({ username: '', password: 'secret_sauce' });
        throw new Error('Expected 400');
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status: number } };
        expect([400, 422]).toContain(axiosErr.response?.status);
      }
    });
  });

  describe('POST /auth/logout', () => {
    it('should logout successfully when authenticated', async () => {
      const loginRes = await client.login({
        username: standardUser.username,
        password: standardUser.password,
      });

      client.setAuthToken(loginRes.data.token);
      const res = await client.logout();
      expect([200, 204]).toContain(res.status);
    });
  });
});
