import {
  test,
  expect,
  seedAccount,
  login,
  seedInvitation,
  removeAccount,
} from './fixtures';

test('the dashboard reports real responses and page views, opens the correct canvas and filters projects', async ({
  page,
  console: watcher,
}) => {
  test.slow();
  const account = await seedAccount();
  const { prisma } = await import('../src/lib/db');
  const invitationId = account.invitationId;
  const names = {
    groomName: 'Raka Adinata',
    brideName: 'Diah Ayuning Lestari',
  };
  const existing = await prisma.template.findUnique({
    where: { slug: 'royal-gold' },
  });
  const royal =
    existing ??
    (await prisma.template.create({
      data: {
        name: 'Royal Gold',
        slug: 'royal-gold',
        category: 'ELEGANT',
        componentName: 'royal-gold',
        isPremium: true,
      },
    }));
  try {
    await prisma.user.update({
      where: { id: account.userId },
      data: { name: 'Raka Adinata', emailVerified: new Date() },
    });
    await prisma.invitation.update({
      where: { id: invitationId },
      data: {
        ...names,
        templateId: royal.id,
        weddingDate: new Date('2027-02-27'),
      },
    });
    await prisma.guest.deleteMany({
      where: { invitationId, id: { not: account.guestIds[0] } },
    });
    await prisma.guest.update({
      where: { id: account.guestIds[0] },
      data: { rsvpStatus: 'ATTENDING' },
    });
    await prisma.analyticsEvent.createMany({
      data: ['PAGE_VIEW', 'PAGE_VIEW', 'SHARE'].map((eventType) => ({
        invitationId,
        eventType,
      })),
    });
    await page.setViewportSize({ width: 1536, height: 864 });
    await login(page);
    await expect(
      page.getByText('Raka Adinata & Diah Ayuning Lestari')
    ).toBeVisible();
    await expect(page.locator('.wd-metrics')).toContainText('2 kunjungan');
    await expect(page.locator('.wd-rsvp dd').first()).toHaveText('1');
    await expect(page.locator('.wd-rsvp dd').last()).toHaveText('0');
    for (const width of [1536, 1280, 820, 390, 320]) {
      await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.wd-hero h2')).toBeInViewport();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(width);
      if (process.env.WED_SCREENSHOTS)
        await page.screenshot({
          path: process.env.WED_SCREENSHOTS + '/dashboard-' + width + '.png',
          fullPage: true,
        });
    }
    await page.getByRole('link', { name: 'Edit di kanvas' }).click();
    await expect(
      page.getByRole('button', { name: 'Keluar studio' })
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: names.groomName })
    ).toBeAttached();
    await expect(page.getByText(/Template klasik masih aktif/)).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Rembulan' })
    ).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Keluar studio' }).click();
    const unchanged = await prisma.invitation.findUniqueOrThrow({
      where: { id: invitationId },
    });
    expect(unchanged.templateId).toBe(royal.id);
    expect(unchanged.settings ?? '').not.toContain('"design"');
    await expect(page.getByLabel('Nama Mempelai Pria')).toHaveValue(
      names.groomName
    );
    await page.setViewportSize({ width: 1366, height: 860 });
    const added = await seedInvitation('second');
    await page.goto('/dashboard');
    await page.getByLabel('Pilih undangan').selectOption(added);
    await expect(page.locator('.wd-ring strong')).toHaveText('2');
    await expect(
      page.getByRole('link', { name: 'Edit di kanvas' })
    ).toHaveAttribute('href', '/dashboard/invitations/' + added + '?studio=1');
    await page.getByRole('link', { name: 'Undangan saya' }).click();
    await page.getByLabel('Filter status').selectOption('PUBLISHED');
    await expect(page.locator('.wd-row')).toHaveCount(1);
    await page.getByLabel('Cari undangan').fill('tidak-cocok');
    await expect(
      page.getByText('Tidak ada undangan yang cocok.')
    ).toBeVisible();
    await page.getByRole('button', { name: 'Atur ulang pencarian' }).click();
    await expect(page.locator('.wd-row')).toHaveCount(2);
    await page.getByRole('link', { name: 'Studio desain' }).click();
    await page.getByRole('link', { name: /Rembulan/ }).click();
    await expect(
      page.getByRole('button', { name: /Rembulan/ })
    ).toHaveAttribute('aria-pressed', 'true');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Pakai template klasik' }).click();
    await expect(
      page.getByRole('button', { name: /Royal Gold/ })
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(375);
    watcher.assertClean();
  } finally {
    await removeAccount();
    if (!existing) await prisma.template.delete({ where: { id: royal.id } });
  }
});
