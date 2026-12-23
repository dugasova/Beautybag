import { describe, it, expect } from 'vitest';
import { createShippingSchema } from './useCheckout';

const validData = {
  firstName: 'Anna',
  lastName: 'Smith',
  email: 'anna@example.com',
  address: '123 Main Street',
  city: 'Kyiv',
  phone: '+380501234567',
};
const schema = createShippingSchema((key) => key);

const expectError = (data: object, field: string, message: string) => {
  const result = schema.safeParse(data);
  expect(result.success).toBe(false);
  if (!result.success) {
    const fieldError = result.error.issues.find((i) => i.path[0] === field);
    expect(fieldError).toBeDefined();
    expect(fieldError!.message).toBe(message);
  }
};

describe('createShippingSchema', () => {
  it('accepts valid data', () => {
    const result = schema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  describe('firstName', () => {
    it('rejects empty string', () => {
      expectError({ ...validData, firstName: '' }, 'firstName', 'checkout.validation.firstNameMin');
    });

    it('rejects single character', () => {
      expectError({ ...validData, firstName: 'A' }, 'firstName', 'checkout.validation.firstNameMin');
    });

    it('accepts 2 characters', () => {
      const result = schema.safeParse({ ...validData, firstName: 'Ab' });
      expect(result.success).toBe(true);
    });
  });

  describe('lastName', () => {
    it('rejects empty string', () => {
      expectError({ ...validData, lastName: '' }, 'lastName', 'checkout.validation.lastNameMin');
    });

    it('rejects single character', () => {
      expectError({ ...validData, lastName: 'S' }, 'lastName', 'checkout.validation.lastNameMin');
    });

    it('accepts 2 characters', () => {
      const result = schema.safeParse({ ...validData, lastName: 'Li' });
      expect(result.success).toBe(true);
    });
  });

  describe('email', () => {
    it('rejects invalid email', () => {
      expectError({ ...validData, email: 'not-an-email' }, 'email', 'checkout.validation.invalidEmail');
    });

    it('rejects empty string', () => {
      expectError({ ...validData, email: '' }, 'email', 'checkout.validation.invalidEmail');
    });

    it('accepts valid email', () => {
      const result = schema.safeParse({ ...validData, email: 'test@mail.com' });
      expect(result.success).toBe(true);
    });
  });

  describe('address', () => {
    it('rejects string shorter than 5 characters', () => {
      expectError({ ...validData, address: '12' }, 'address', 'checkout.validation.addressMin');
    });

    it('rejects empty string', () => {
      expectError({ ...validData, address: '' }, 'address', 'checkout.validation.addressMin');
    });

    it('accepts 5 characters', () => {
      const result = schema.safeParse({ ...validData, address: '12345' });
      expect(result.success).toBe(true);
    });
  });

  describe('city', () => {
    it('rejects single character', () => {
      expectError({ ...validData, city: 'K' }, 'city', 'checkout.validation.cityMin');
    });

    it('accepts 2 characters', () => {
      const result = schema.safeParse({ ...validData, city: 'LA' });
      expect(result.success).toBe(true);
    });
  });

  describe('phone', () => {
    it('rejects too short number', () => {
      expectError({ ...validData, phone: '12345' }, 'phone', 'checkout.validation.phoneInvalid');
    });

    it('rejects letters', () => {
      expectError({ ...validData, phone: 'abcdefghijk' }, 'phone', 'checkout.validation.phoneInvalid');
    });

    it('accepts phone with + prefix', () => {
      const result = schema.safeParse({ ...validData, phone: '+380501234567' });
      expect(result.success).toBe(true);
    });

    it('accepts phone without + prefix', () => {
      const result = schema.safeParse({ ...validData, phone: '0501234567' });
      expect(result.success).toBe(true);
    });

    it('accepts phone with spaces and dashes', () => {
      const result = schema.safeParse({ ...validData, phone: '+38 (050) 123-45' });
      expect(result.success).toBe(true);
    });

    it('rejects phone longer than 15 characters', () => {
      expectError({ ...validData, phone: '+1234567890123456' }, 'phone', 'checkout.validation.phoneInvalid');
    });
  });

  it('reports multiple errors at once', () => {
    const result = schema.safeParse({
      firstName: '',
      lastName: '',
      email: 'bad',
      address: '',
      city: '',
      phone: '123',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThanOrEqual(6);
    }
  });
});
