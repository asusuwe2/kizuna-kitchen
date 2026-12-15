import { z } from 'zod';

const localizedSchema = z.object({
  id: z.string().min(1),
  en: z.string().min(1),
  ja: z.string().min(1)
});

export const menuItemSchema = z.object({
  id: z.string().min(1),
  cat: z.string().min(1),
  img: z.string().min(1),
  price: z.number().int().positive(),
  spicy: z.number().int().min(0).max(5),
  veg: z.boolean(),
  nuts: z.boolean(),
  cal: z.number().int().nonnegative(),
  popular: z.boolean(),
  halal: z.boolean().optional(),
  name: localizedSchema,
  desc: localizedSchema,
  story: localizedSchema,
  pairing: z.string()
});

export const cartLineSchema = z.object({
  id: z.string().min(1),
  qty: z.number().int().min(1).max(99)
});

export const checkoutSchema = z.object({
  orderType: z.enum(['dine-in', 'takeaway']),
  outletCode: z.string().min(1),
  promoCode: z.string().trim().max(24).optional(),
  usePoints: z.boolean().default(false),
  paymentMethod: z.enum(['QRIS', 'Virtual Account', 'E-wallet', 'Kartu kredit', 'Tunai di kasir']),
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().email('Email tidak valid'),
  lines: z.array(cartLineSchema).min(1, 'Keranjang masih kosong')
});

export const reservationSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().email('Email tidak valid'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal tidak valid'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Jam tidak valid'),
  people: z.number().int().min(1).max(20),
  outletCode: z.string().min(1)
});

export const emailSchema = z.string().email('Email tidak valid');

export const otpSchema = z.string().regex(/^\d{6}$/, 'Kode harus 6 digit');

export const staffIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^KZ-[A-Z]{2,6}-[A-Z]{3}\d{2}$/, 'Format ID: KZ-{OUTLET}-{JABATAN}{NN}');

export const loginCustomerSchema = z.object({ email: emailSchema });
export const loginStaffSchema = z.object({ staffId: staffIdSchema });

export const staffPinSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'PIN harus 6 digit angka');

export const loginStaffPinSchema = z.object({ staffId: staffIdSchema, pin: staffPinSchema });
export const changeStaffPinSchema = z.object({ currentPin: staffPinSchema, newPin: staffPinSchema });
export const verifyOtpSchema = z.object({ identifier: z.string().min(3), code: otpSchema });

export const newsletterSchema = z.object({ email: emailSchema });

export const menuListSchema = z.array(menuItemSchema);

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ReservationInput = z.infer<typeof reservationSchema>;
export type CartLineInput = z.infer<typeof cartLineSchema>;
