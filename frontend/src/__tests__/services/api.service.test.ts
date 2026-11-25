import { describe, it, expect, vi } from 'vitest';
import {
  setMemoryAccessToken,
  getMemoryAccessToken,
  notifyAuthExpired,
  getApiErrorMessage,
} from '../../services/api.service';

describe('ApiService & Error Handling', () => {
  it('stores and retrieves access token in memory', () => {
    setMemoryAccessToken('test-jwt-token-xyz');
    expect(getMemoryAccessToken()).toBe('test-jwt-token-xyz');

    setMemoryAccessToken(null);
    expect(getMemoryAccessToken()).toBeNull();
  });

  it('dispatches nutriscan:auth-expired custom event and resets token', () => {
    const eventHandler = vi.fn();
    window.addEventListener('nutriscan:auth-expired', eventHandler);

    setMemoryAccessToken('token-to-clear');
    notifyAuthExpired();

    expect(getMemoryAccessToken()).toBeNull();
    expect(eventHandler).toHaveBeenCalledTimes(1);

    window.removeEventListener('nutriscan:auth-expired', eventHandler);
  });

  it('extracts detail string from backend error response', () => {
    const errorObj = {
      response: {
        status: 404,
        data: { detail: 'Product not found in Open Food Facts database.' },
      },
    };
    expect(getApiErrorMessage(errorObj)).toBe('Product not found in Open Food Facts database.');
  });

  it('extracts validation error message from array detail', () => {
    const errorObj = {
      response: {
        status: 422,
        data: {
          detail: [{ loc: ['body', 'email'], msg: 'value is not a valid email address' }],
        },
      },
    };
    expect(getApiErrorMessage(errorObj)).toBe('value is not a valid email address');
  });

  it('falls back to status code text or network error description', () => {
    const netError = new Error('Network Error: connection refused');
    expect(getApiErrorMessage(netError)).toBe('Network connection failed. Please check your internet connection.');

    const notFoundError = { response: { status: 404 } };
    expect(getApiErrorMessage(notFoundError)).toBe('The requested resource was not found.');

    const unknownError = { foo: 'bar' };
    expect(getApiErrorMessage(unknownError, 'Custom fallback')).toBe('Custom fallback');
  });
});
