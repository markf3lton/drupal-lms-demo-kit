import { test, expect } from '@playwright/test';

test('login page loads', async ({ page }) => {
  await page.goto('/user/login');
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
});

test('Molly Larkins can log in', async ({ page }) => {
  await page.goto('/user/login');

  await page.getByLabel('Username').fill(process.env.TEST_USER ?? 'Molly Larkins');
  await page.getByLabel('Password').fill(process.env.TEST_PASS ?? '123456');
  await page.getByRole('button', { name: 'Log in' }).click();

  // After a successful login, Drupal leaves the login page
  // and shows a "Log out" link.
  await expect(page).not.toHaveURL(/\/user\/login/);
  await expect(page.getByRole('link', { name: 'Log out' })).toBeVisible();

  // Hold on the final page when recording a demo video.
  if (process.env.VIDEO) await page.waitForTimeout(3000);

});
