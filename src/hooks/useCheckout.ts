import { z } from 'zod';

export const createShippingSchema = (t: (key: string) => string) =>
  z.object({
    firstName: z.string().min(2, t('checkout.validation.firstNameMin')),
    lastName: z.string().min(2, t('checkout.validation.lastNameMin')),
    email: z.email({ error: t('checkout.validation.invalidEmail') }),
    address: z.string().min(5, t('checkout.validation.addressMin')),
    city: z.string().min(2, t('checkout.validation.cityMin')),
    phone: z.string().regex(/^\+?[\d\s\-()]{10,15}$/, t('checkout.validation.phoneInvalid')),
  });

export type ShippingFormValues = z.infer<ReturnType<typeof createShippingSchema>>;
