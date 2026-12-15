import { expect, test } from '@playwright/test';

test('beranda tampil dalam tiga bahasa', async ({ page }) => {
  for (const locale of ['id', 'en', 'ja']) {
    await page.goto(`/${locale}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1').first()).toBeVisible();
  }
});

test('tambah ke keranjang lalu checkout sampai kode pesanan', async ({ page }) => {
  await page.goto('/id/menu');
  await page.waitForLoadState('networkidle');

  // 1. Tambah hidangan pertama dari katalog (tunggu hidrasi + badge keranjang)
  const cartButton = page.locator('header').getByRole('button', { name: 'Keranjang' });
  await page.getByRole('button', { name: /^Tambah ke keranjang/i }).first().click();
  await expect(cartButton.locator('span').first()).toHaveText('1');

  // 2. Buka drawer keranjang dari header
  await cartButton.click();
  const cart = page.getByRole('dialog');
  await expect(cart).toBeVisible();
  await expect(cart.getByText(/Subtotal/i)).toBeVisible();

  // 3. Lanjut ke checkout
  await page.getByRole('button', { name: /Lanjut ke pembayaran/i }).click();
  const checkout = page.getByRole('dialog');
  await expect(checkout.getByText(/Selesaikan pesananmu/i)).toBeVisible();

  await page.locator('#name').fill('Tamu Kizuna');
  await page.locator('#email').fill('tamu@kizuna.id');
  await page.locator('input[name="paymentMethod"][value="Tunai di kasir"]').check();

  // 4. Buat pesanan nyata di API dan pastikan kode pesanan muncul
  await page.getByRole('button', { name: /^Bayar/i }).click();
  await expect(page.getByText(/KZ-20\d{6}-\d{4}/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Pesanan diterima/i)).toBeVisible();
});

test('daftar memakai OTP email dan tombol daftar akun', async ({ page }) => {
  await page.goto('/id/login');
  await expect(page.getByLabel(/Username atau email/i)).toBeVisible();

  await page.getByRole('tab', { name: 'Daftar' }).click();
  await expect(page.getByLabel(/^Email$/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kirim kode verifikasi' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Daftar akun' })).toBeVisible();
  await expect(page.getByText(/123456/)).toHaveCount(0);
});
