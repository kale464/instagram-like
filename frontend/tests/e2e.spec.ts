import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5173';
const EMAIL = 'testuser@gmail.com';
const PASSWORD = 'Pa$$w0rd123';
const NEW_PASSWORD = 'Pa$$w0rd1234';

test.describe('App testing', () => {
  test('creates user', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Create Account').click();
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: "Create Account" }).click();
    await expect(page).toHaveURL(/.*\/social/);
  });

  test('logs in and logs out', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: "Login" }).click();
    await page.waitForURL(/.*\/social/);
    await expect(page).toHaveURL(/.*\/social/);
    await page.getByRole('link', { name: "Logout" }).click();
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('does not let you access social page without login', async ({ page }) => {
    await page.goto(`${BASE_URL}/social`);
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('fails to login with invalid credentials', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill('wrongpassword');
    await page.getByRole('button', { name: "Login" }).click();
    await expect(page.getByText('Wrong email or password')).toBeVisible();
  });

  test('fails to create user with existing email and username', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Create Account').click();
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: "Create Account" }).click();
    await expect(page.getByText('An account with this email and username already exists.')).toBeVisible();
  });

  test('fails to create user with existing email', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Create Account').click();
    await page.getByPlaceholder('Username').fill('newuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: "Create Account" }).click();
    await expect(page.getByText('An account with this email already exists.')).toBeVisible();
  });

  test('fails to create user with existing username', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Create Account').click();
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill('test@gmail.com');
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: "Create Account" }).click();
    await expect(page.getByText('An account with this username already exists.')).toBeVisible();
  });

  test('fails to update password with wrong email', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Forgot Password').click();
    await page.getByPlaceholder('Email').fill('test@gmail.com');
    await page.getByRole('button', { name: "Send recovery code" }).click();
    await expect(page.getByText('No users found with that email address.')).toBeVisible();
  });

  test('fails to update password with wrong verification code', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByText('Forgot Password').click();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: "Send recovery code" }).click();
    await page.waitForTimeout(1000);
    await page.getByPlaceholder('Recovery code').fill('1');
    await page.getByRole('button', { name: "Verify Code" }).click();
    await expect(page.getByText('Invalid recovery code')).toBeVisible();
  });

  test('changes password', async ({ page, request }) => {
    await page.goto(BASE_URL);
    await page.getByText('Forgot Password').click();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: "Send recovery code" }).click();
    await page.waitForTimeout(1000);
    const response = await request.get('http://localhost:8025/api/v2/messages');
    const latest = (await response.json()).items[0];
    const body = latest.Content.Body;
    const match = body.match(/\d{6}/);
    const recoveryCode = match ? match[0] : '';
    await page.getByPlaceholder('Recovery code').fill(recoveryCode);
    await page.getByRole('button', { name: "Verify Code" }).click();
    await page.getByPlaceholder('New password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: "Reset Password" }).click();
    await expect(page.getByText('Password reset successful! You can now log in.')).toBeVisible();
  });
});

test.describe('Post and Comment tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/.*\/social/);
  });

  test('adds post', async ({ page }) => {
    await page.getByRole('button', { name: '+' }).click();
    await page.getByPlaceholder('Description').fill('test post');
    await page.getByPlaceholder('Image URL (optional)').fill('https://upload.wikimedia.org/wikipedia/commons/1/11/Test-Logo.svg');
    await page.getByText('Add image').click();
    await page.getByPlaceholder('Image URL (optional)').last().fill('https://upload.wikimedia.org/wikipedia/commons/1/11/Test-Logo.svg');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.locator('div.post').first()).toContainText('test post');
  });

  test('updates post', async ({ page }) => {
    await page.locator('div.post').first().getByRole('button', { name: 'Update' }).click();
    await page.getByPlaceholder('Description').fill('updated post');
    await page.locator('button.remove-image').last().click();
    await page.getByRole('button', { name: 'Update', exact: true }).click();
    await expect(page.locator('div.post').first()).toContainText('updated post');
  });

  test('does not create empty comment', async ({ page }) => {
    await page.getByPlaceholder('Add a comment...').first().press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.locator('input.update-comment')).toHaveCount(0);
  });

  test('creates comment', async ({ page }) => {
    page.getByRole('textbox', { name: 'Add a comment...' }).first().fill('test comment');
    await page.getByPlaceholder('Add a comment...').first().press('Enter');
    await expect(page.locator('input.update-comment').first()).toHaveValue('test comment');
  });

  test('updates comment', async ({ page }) => {
    const commentInput = page.locator('input.update-comment').first();
    await commentInput.fill('updated comment');
    await commentInput.press('Enter');
    await expect(commentInput).toHaveValue('updated comment');
  });

  test('does not update comment with empty text', async ({ page }) => {
    const commentInput = page.locator('input.update-comment').first();
    await commentInput.fill('');
    await commentInput.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.locator('input.update-comment').first()).toHaveValue('updated comment');
  });

  test('deletes comment', async ({ page }) => {
    await page.locator('button.delete-comment').first().click();
    await expect(page.locator('div.post').first()).not.toContainText('updated comment');
  });

  test('deletes post', async ({ page }) => {
    const firstPost = page.locator('div.post').first();
    await firstPost.getByRole('button', { name: 'Delete Post' }).click();
    await page.locator('button.delete-btn').first().click();
    await expect(page.locator('div.post').first()).not.toContainText('test post');
  });

  test('delete user', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.getByRole('textbox', { name: 'Email' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill(EMAIL);
    await page.getByRole('textbox', { name: 'Password' }).click();
    await page.getByRole('textbox', { name: 'Password' }).fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.getByRole('button', { name: 'Delete Account' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.waitForURL('**/login')
    await expect(page.url()).toContain('/login');
  });
});
