import { test, expect, seedAccount, removeAccount, login } from './fixtures';

test('mobile draft survives reload and reduced motion uses a still poster', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/templates/studio');
  await page.getByRole('button', { name: 'Teks', exact: true }).click();
  await page.getByLabel('Isi teks').fill('Hari bahagia');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh poster PNG' }).click();
  expect((await download).suggestedFilename()).toBe('WedInvite.png');
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText(/Draf tersimpan/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('img', { name: 'Hari bahagia' })).toBeAttached();
  await expect(page.locator('[data-layer=butterfly] canvas')).toBeVisible();
  await expect(page.locator('[data-layer=butterfly] img')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390
  );
});

test('owner edits layers, saves to PostgreSQL and opens the guest link', async ({
  page,
  console,
}) => {
  test.slow();
  const seeded = await seedAccount();
  try {
    await login(page);
    await page.goto('/dashboard/invitations/' + seeded.invitationId);
    const button = (name: string) =>
      page.getByRole('button', { name, exact: true });
    await button('Edit di kanvas').click();
    await button('Teks').click();
    await page.getByLabel('Isi teks').fill('Untuk {tamu}');
    await button('Duplikat').click();
    await expect(page.locator('[data-layer]')).toHaveCount(8);
    await button('Urungkan').click();
    await expect(page.locator('[data-layer]')).toHaveCount(7);
    await button('Ulangi').click();
    await button('Urungkan').click();
    const box = (await page.locator('[data-layer=groom]').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 28, box.y + box.height / 2, {
      steps: 4,
    });
    await page.mouse.up();
    expect(
      (await page.locator('[data-layer=groom]').boundingBox())!.x
    ).toBeGreaterThan(box.x + 24);
    await button('Isi').click();
    await button('Sembunyikan Buku tamu').click();
    await button('Naikkan Acara').click();
    await button('Penutup').click();
    await button('Kotak').click();
    await button('Simpan').click();
    await expect(page.getByText('Undangan berhasil disimpan')).toBeVisible();
    await button('Keluar studio').click();
    await expect(button('Tersimpan')).toBeDisabled();
    await page.reload();
    await button('Edit di kanvas').click();
    await expect(
      page.getByRole('img', { name: 'Untuk Dian & Keluarga' })
    ).toBeAttached();
    await page.goto('/' + seeded.slug + '/to/zze2e000');
    await expect(
      page.getByRole('img', { name: 'Untuk Andi Pratama' })
    ).toBeAttached();
    const butterfly = page.locator('[data-layer=butterfly] img');
    await expect(butterfly).toBeVisible();
    await expect(butterfly).toHaveAttribute('src', '/studio/kupu.webp');
    await button('Buka Undangan').click();
    await expect(page.locator('[data-section=rsvp]')).toBeVisible();
    await expect(page.locator('[data-section=wishes]')).toHaveCount(0);
    await expect(page.locator('[data-section]').nth(2)).toHaveAttribute(
      'data-section',
      'events'
    );
    await expect(page.locator('[data-layer]')).toHaveCount(4);
    console.assertClean();
  } finally {
    await removeAccount();
  }
});

test('a demo design can be used for a new invitation', async ({ page }) => {
  test.slow();
  await seedAccount();
  try {
    await page.goto('/templates/studio?koleksi=malam');
    const button = (name: string) =>
      page.getByRole('button', { name, exact: true });
    await button('Kupu-kupu WebP').click();
    await button('Simpan').click();
    await expect(page.getByText(/Draf tersimpan/)).toBeVisible();
    await login(page);
    await page.goto('/dashboard/invitations/new');
    await button('Pakai draf studio').click();
    await expect(page.getByLabel('Nama Mempelai Pria')).toHaveValue('Arga');
    await expect(page.getByLabel('Tanggal Pernikahan')).toHaveValue(
      '2028-08-20'
    );
    await button('Buat Undangan').click();
    await button('Edit di kanvas').click();
    await expect(button('Rembulan')).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.locator('[data-artboard] img[src="/studio/kupu.webp"]')
    ).toBeVisible();
  } finally {
    await removeAccount();
  }
});
