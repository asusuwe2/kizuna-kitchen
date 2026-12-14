/**
 * Kizuna Kitchen — 32 entities (laporan induk §4.2)
 * Postgres 18 / Supabase. Transformasi ERD→LRS: PK underline, FK di sisi N,
 * N:M dipecah lewat tabel asosiatif (recipe_ingredients, po_items, order_items).
 */
import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
};

/* ---------------- Autentikasi & umum ---------------- */
export const roles = pgTable('roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 80 }).notNull(),
  description: text('description')
});

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roleId: uuid('role_id').references(() => roles.id).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    fullName: varchar('full_name', { length: 120 }).notNull(),
    phone: varchar('phone', { length: 24 }),
    avatarUrl: text('avatar_url'),
    locale: varchar('locale', { length: 5 }).default('id').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    ...timestamps
  },
  (table) => [uniqueIndex('users_email_unique').on(table.email)]
);

export const otpVerifications = pgTable(
  'otp_verifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    identifier: varchar('identifier', { length: 255 }).notNull(),
    codeHash: varchar('code_hash', { length: 255 }).notNull(),
    purpose: varchar('purpose', { length: 32 }).default('login').notNull(),
    attempts: integer('attempts').default(0).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('otp_identifier_idx').on(table.identifier)]
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id),
    type: varchar('type', { length: 40 }).notNull(),
    title: varchar('title', { length: 160 }).notNull(),
    body: text('body'),
    channel: varchar('channel', { length: 20 }).default('in_app').notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('notifications_user_idx').on(table.userId, table.createdAt)]
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorUserId: uuid('actor_user_id').references(() => users.id),
    action: varchar('action', { length: 80 }).notNull(),
    entity: varchar('entity', { length: 60 }).notNull(),
    entityId: varchar('entity_id', { length: 80 }),
    metadata: text('metadata'),
    ipAddress: varchar('ip_address', { length: 45 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('audit_entity_idx').on(table.entity, table.entityId)]
);

/* ---------------- Outlet & SDM ---------------- */
export const outlets = pgTable(
  'outlets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 12 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    mall: varchar('mall', { length: 120 }).notNull(),
    city: varchar('city', { length: 60 }).notNull(),
    floor: varchar('floor', { length: 60 }),
    phone: varchar('phone', { length: 24 }),
    mapsEmbedUrl: text('maps_embed_url'),
    openTime: varchar('open_time', { length: 5 }).default('10:00').notNull(),
    closeTime: varchar('close_time', { length: 5 }).default('22:00').notNull(),
    ...timestamps
  },
  (table) => [uniqueIndex('outlets_code_unique').on(table.code)]
);

export const employees = pgTable(
  'employees',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id).unique(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    kodeKaryawan: varchar('kode_karyawan', { length: 24 }).notNull(),
    fullName: varchar('full_name', { length: 120 }).notNull(),
    jabatan: varchar('jabatan', { length: 24 }).notNull(),
    role: varchar('role', { length: 24 }).notNull(),
    joinDate: timestamp('join_date', { withTimezone: true }),
    isActive: boolean('is_active').default(true).notNull(),
    ...timestamps
  },
  (table) => [
    uniqueIndex('employees_kode_unique').on(table.kodeKaryawan),
    index('employees_outlet_idx').on(table.outletId)
  ]
);

export const shifts = pgTable('shifts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 20 }).notNull(),
  startTime: varchar('start_time', { length: 5 }).notNull(),
  endTime: varchar('end_time', { length: 5 }).notNull(),
  durationHours: numeric('duration_hours', { precision: 4, scale: 1 }).notNull()
});

export const schedules = pgTable(
  'schedules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    employeeId: uuid('employee_id').references(() => employees.id).notNull(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    shiftId: uuid('shift_id').references(() => shifts.id).notNull(),
    workDate: timestamp('work_date', { withTimezone: true }).notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    ...timestamps
  },
  (table) => [index('schedules_employee_date_idx').on(table.employeeId, table.workDate)]
);

export const attendance = pgTable(
  'attendance',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    employeeId: uuid('employee_id').references(() => employees.id).notNull(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    scheduleId: uuid('schedule_id').references(() => schedules.id),
    date: timestamp('date', { withTimezone: true }).notNull(),
    checkInAt: timestamp('check_in_at', { withTimezone: true }),
    checkOutAt: timestamp('check_out_at', { withTimezone: true }),
    checkInLat: numeric('check_in_lat', { precision: 9, scale: 6 }),
    checkInLng: numeric('check_in_lng', { precision: 9, scale: 6 }),
    status: varchar('status', { length: 20 }).default('present').notNull(),
    ...timestamps
  },
  (table) => [index('attendance_employee_date_idx').on(table.employeeId, table.date)]
);

export const payrolls = pgTable(
  'payrolls',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    employeeId: uuid('employee_id').references(() => employees.id).notNull(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    period: varchar('period', { length: 7 }).notNull(),
    gajiPokok: numeric('gaji_pokok', { precision: 12, scale: 2 }).notNull(),
    tunjangan: numeric('tunjangan', { precision: 12, scale: 2 }).default('0').notNull(),
    potongan: numeric('potongan', { precision: 12, scale: 2 }).default('0').notNull(),
    totalBersih: numeric('total_bersih', { precision: 12, scale: 2 }).notNull(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    ...timestamps
  },
  (table) => [uniqueIndex('payroll_employee_period_unique').on(table.employeeId, table.period)]
);

export const jobApplicants = pgTable('job_applicants', {
  id: uuid('id').defaultRandom().primaryKey(),
  outletId: uuid('outlet_id').references(() => outlets.id),
  fullName: varchar('full_name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 24 }),
  position: varchar('position', { length: 60 }).notNull(),
  cvUrl: text('cv_url'),
  stage: varchar('stage', { length: 24 }).default('applied').notNull(),
  notes: text('notes'),
  ...timestamps
});

/* ---------------- Menu & dapur ---------------- */
export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 40 }).notNull().unique(),
  nameId: varchar('name_id', { length: 80 }).notNull(),
  nameEn: varchar('name_en', { length: 80 }).notNull(),
  nameJa: varchar('name_ja', { length: 80 }).notNull(),
  sortOrder: integer('sort_order').default(0).notNull()
});

export const menus = pgTable(
  'menus',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    categoryId: uuid('category_id').references(() => categories.id).notNull(),
    slug: varchar('slug', { length: 60 }).notNull(),
    nameId: varchar('name_id', { length: 120 }).notNull(),
    nameEn: varchar('name_en', { length: 120 }).notNull(),
    nameJa: varchar('name_ja', { length: 120 }).notNull(),
    descriptionId: text('description_id'),
    descriptionEn: text('description_en'),
    descriptionJa: text('description_ja'),
    price: integer('price').notNull(),
    imageUrl: text('image_url'),
    isHalal: boolean('is_halal').default(true).notNull(),
    isVegetarian: boolean('is_vegetarian').default(false).notNull(),
    isAvailable: boolean('is_available').default(true).notNull(),
    spicyLevel: integer('spicy_level').default(0).notNull(),
    calories: integer('calories'),
    ...timestamps
  },
  (table) => [uniqueIndex('menus_slug_unique').on(table.slug)]
);

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  unit: varchar('unit', { length: 20 }).notNull(),
  halalCertExpiry: timestamp('halal_cert_expiry', { withTimezone: true }),
  ...timestamps
});

export const recipeIngredients = pgTable(
  'recipe_ingredients',
  {
    menuId: uuid('menu_id').references(() => menus.id).notNull(),
    ingredientId: uuid('ingredient_id').references(() => ingredients.id).notNull(),
    quantity: numeric('quantity', { precision: 10, scale: 2 }).notNull(),
    unit: varchar('unit', { length: 20 }).notNull()
  },
  (table) => [primaryKey({ columns: [table.menuId, table.ingredientId] })]
);

export const chefProfiles = pgTable('chef_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  employeeId: uuid('employee_id').references(() => employees.id).notNull().unique(),
  speciality: varchar('speciality', { length: 120 }).notNull(),
  yearsExperience: integer('years_experience').default(0).notNull(),
  signatureMenuId: uuid('signature_menu_id').references(() => menus.id),
  bio: text('bio'),
  photoUrl: text('photo_url'),
  ...timestamps
});

/* ---------------- Inventory & pembelian ---------------- */
export const suppliers = pgTable('suppliers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  contactName: varchar('contact_name', { length: 120 }),
  phone: varchar('phone', { length: 24 }),
  halalCertNumber: varchar('halal_cert_number', { length: 80 }),
  halalCertExpiry: timestamp('halal_cert_expiry', { withTimezone: true }),
  performanceScore: numeric('performance_score', { precision: 3, scale: 1 }).default('0').notNull(),
  ...timestamps
});

export const outletStocks = pgTable(
  'outlet_stocks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    ingredientId: uuid('ingredient_id').references(() => ingredients.id).notNull(),
    quantity: numeric('quantity', { precision: 10, scale: 2 }).default('0').notNull(),
    minimumQuantity: numeric('minimum_quantity', { precision: 10, scale: 2 }).default('0').notNull(),
    expiryDate: timestamp('expiry_date', { withTimezone: true }),
    ...timestamps
  },
  (table) => [uniqueIndex('outlet_stock_unique').on(table.outletId, table.ingredientId)]
);

export const stockMovements = pgTable(
  'stock_movements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    ingredientId: uuid('ingredient_id').references(() => ingredients.id).notNull(),
    type: varchar('type', { length: 20 }).notNull(),
    quantity: numeric('quantity', { precision: 10, scale: 2 }).notNull(),
    reference: varchar('reference', { length: 60 }),
    createdBy: uuid('created_by').references(() => employees.id),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('stock_movements_outlet_idx').on(table.outletId, table.createdAt)]
);

export const purchaseOrders = pgTable(
  'purchase_orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    supplierId: uuid('supplier_id').references(() => suppliers.id).notNull(),
    requestedBy: uuid('requested_by').references(() => employees.id),
    approvedBy: uuid('approved_by').references(() => employees.id),
    status: varchar('status', { length: 20 }).default('draft').notNull(),
    total: numeric('total', { precision: 12, scale: 2 }).default('0').notNull(),
    expectedAt: timestamp('expected_at', { withTimezone: true }),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    ...timestamps
  },
  (table) => [index('po_outlet_status_idx').on(table.outletId, table.status)]
);

export const poItems = pgTable(
  'po_items',
  {
    purchaseOrderId: uuid('purchase_order_id').references(() => purchaseOrders.id).notNull(),
    ingredientId: uuid('ingredient_id').references(() => ingredients.id).notNull(),
    quantity: numeric('quantity', { precision: 10, scale: 2 }).notNull(),
    unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull(),
    receivedQuantity: numeric('received_quantity', { precision: 10, scale: 2 }).default('0').notNull()
  },
  (table) => [primaryKey({ columns: [table.purchaseOrderId, table.ingredientId] })]
);

/* ---------------- Transaksi ---------------- */
export const restaurantTables = pgTable(
  'restaurant_tables',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    code: varchar('code', { length: 16 }).notNull(),
    capacity: integer('capacity').default(2).notNull(),
    status: varchar('status', { length: 20 }).default('available').notNull(),
    qrToken: varchar('qr_token', { length: 64 }),
    ...timestamps
  },
  (table) => [uniqueIndex('table_outlet_code_unique').on(table.outletId, table.code)]
);

export const reservations = pgTable(
  'reservations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 24 }).notNull().unique(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    userId: uuid('user_id').references(() => users.id),
    tableId: uuid('table_id').references(() => restaurantTables.id),
    guestName: varchar('guest_name', { length: 120 }).notNull(),
    guestEmail: varchar('guest_email', { length: 255 }).notNull(),
    guestPhone: varchar('guest_phone', { length: 24 }),
    reservedAt: timestamp('reserved_at', { withTimezone: true }).notNull(),
    partySize: integer('party_size').notNull(),
    status: varchar('status', { length: 20 }).default('confirmed').notNull(),
    ...timestamps
  },
  (table) => [index('reservations_outlet_time_idx').on(table.outletId, table.reservedAt)]
);

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 24 }).notNull().unique(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    userId: uuid('user_id').references(() => users.id),
    employeeId: uuid('employee_id').references(() => employees.id),
    tableId: uuid('table_id').references(() => restaurantTables.id),
    orderType: varchar('order_type', { length: 16 }).notNull(),
    status: varchar('status', { length: 24 }).default('pending_payment').notNull(),
    subtotal: integer('subtotal').default(0).notNull(),
    tax: integer('tax').default(0).notNull(),
    serviceCharge: integer('service_charge').default(0).notNull(),
    discount: integer('discount').default(0).notNull(),
    total: integer('total').default(0).notNull(),
    notes: text('notes'),
    paymentMethod: varchar('payment_method', { length: 80 }),
    paymentType: varchar('payment_type', { length: 40 }),
    ...timestamps
  },
  (table) => [index('orders_outlet_created_idx').on(table.outletId, table.createdAt)]
);

export const orderItems = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  menuId: uuid('menu_id').references(() => menus.id).notNull(),
  quantity: integer('quantity').default(1).notNull(),
  unitPrice: integer('unit_price').notNull(),
  notes: text('notes'),
  status: varchar('status', { length: 16 }).default('queued').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    orderId: uuid('order_id').references(() => orders.id).notNull().unique(),
    method: varchar('method', { length: 24 }).notNull(),
    provider: varchar('provider', { length: 24 }).default('midtrans').notNull(),
    midtransId: varchar('midtrans_id', { length: 80 }),
    amount: integer('amount').notNull(),
    status: varchar('status', { length: 20 }).default('pending').notNull(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    rawNotification: text('raw_notification'),
    ...timestamps
  },
  (table) => [index('payments_status_idx').on(table.status)]
);

/* ---------------- Loyalty & marketing ---------------- */
export const kizunaMembers = pgTable('kizuna_members', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull().unique(),
  memberCode: varchar('member_code', { length: 24 }).notNull().unique(),
  tier: varchar('tier', { length: 20 }).default('tomodachi').notNull(),
  pointsBalance: integer('points_balance').default(0).notNull(),
  stamps: integer('stamps').default(0).notNull(),
  joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
  ...timestamps
});

export const pointTransactions = pgTable(
  'point_transactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    memberId: uuid('member_id').references(() => kizunaMembers.id).notNull(),
    orderId: uuid('order_id').references(() => orders.id),
    type: varchar('type', { length: 16 }).notNull(),
    points: integer('points').notNull(),
    description: varchar('description', { length: 160 }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('points_member_idx').on(table.memberId, table.createdAt)]
);

export const promotions = pgTable('promotions', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 32 }).notNull().unique(),
  name: varchar('name', { length: 120 }).notNull(),
  discountType: varchar('discount_type', { length: 16 }).notNull(),
  discountValue: numeric('discount_value', { precision: 12, scale: 2 }).notNull(),
  maxDiscount: integer('max_discount'),
  minSpend: integer('min_spend').default(0).notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
  quota: integer('quota'),
  usedCount: integer('used_count').default(0).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  ...timestamps
});

export const campaigns = pgTable('campaigns', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  channel: varchar('channel', { length: 24 }).notNull(),
  status: varchar('status', { length: 20 }).default('draft').notNull(),
  budget: integer('budget').default(0).notNull(),
  spend: integer('spend').default(0).notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  createdBy: uuid('created_by').references(() => users.id),
  ...timestamps
});

export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    outletId: uuid('outlet_id').references(() => outlets.id).notNull(),
    menuId: uuid('menu_id').references(() => menus.id),
    userId: uuid('user_id').references(() => users.id),
    orderId: uuid('order_id').references(() => orders.id),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    photoUrl: text('photo_url'),
    isModerated: boolean('is_moderated').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('reviews_outlet_idx').on(table.outletId, table.createdAt)]
);

/* ---------------- Akun pelanggan (auth web) ---------------- */
export const newsletterSubscribers = pgTable(
  'newsletter_subscribers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull(),
    subscribedAt: timestamp('subscribed_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [uniqueIndex('newsletter_email_unique').on(table.email)]
);

export const customerAccounts = pgTable(
  'customer_accounts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    memberCode: varchar('member_code', { length: 32 }).notNull(),
    username: varchar('username', { length: 20 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    phone: varchar('phone', { length: 24 }).default('').notNull(),
    birthday: varchar('birthday', { length: 10 }).default('').notNull(),
    city: varchar('city', { length: 80 }).default('').notNull(),
    address: text('address').default('').notNull(),
    allergies: text('allergies').default('').notNull(),
    spice: varchar('spice', { length: 10 }).default('medium').notNull(),
    points: integer('points').default(0).notNull(),
    stamps: integer('stamps').default(0).notNull(),
    joinedAt: varchar('joined_at', { length: 10 }).notNull(),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    ...timestamps
  },
  (table) => [
    uniqueIndex('customer_accounts_email_unique').on(table.email),
    uniqueIndex('customer_accounts_username_unique').on(table.username)
  ]
);
