import { test, expect } from '@playwright/test';

const BASE_URL = 'http://frontend:5173';
const EMAIL = 'testuser@gmail.com';
const PASSWORD = 'Pa$$w0rd123';
const NEW_PASSWORD = 'Pa$$w0rd1234';

test.describe('Authentication & Security', () => {
  test('Create account from /login and redirect to /social', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByText('Create Account', { exact: true }).click();
    await expect(page).toHaveURL(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page).toHaveURL(`${BASE_URL}/social`);
  });

  test('Login and logout flow', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    await expect(page).toHaveURL(`${BASE_URL}/social`);
    await page.getByRole('link', { name: 'Logout', exact: true }).click();
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('Login error with wrong credentials shows "Wrong email or password"', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('Email').fill('wrongemail@gmail.com');
    await page.getByPlaceholder('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page.getByText('Wrong email or password', { exact: true })).toBeVisible();
  });

  test('Create account error: existing email and username', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email and username already exists.', { exact: true })).toBeVisible();
  });

  test('Create account error: existing email only', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('newuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email already exists.', { exact: true })).toBeVisible();
  });

  test('Create account error: existing username only', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill('newemail@gmail.com');
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this username already exists.', { exact: true })).toBeVisible();
  });

  test('Forgot password flow with recovery code and reset password', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByText('Forgot Password', { exact: true }).click();
    await expect(page).toHaveURL(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code', exact: true }).click();
    await page.waitForTimeout(1000);

    const response = await request.get('http://mailhog:8025/api/v2/messages');
    const body = await response.json();
    const lastEmail = body.items[0];
    const content = lastEmail.Content.Body;
    const codeMatch = content.match(/\d{6}/);
    const recoveryCode = codeMatch ? codeMatch[0] : '';

    await page.getByPlaceholder('Recovery code').fill(recoveryCode);
    await page.getByRole('button', { name: 'Verify Code', exact: true }).click();
    await page.getByPlaceholder('New password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Reset Password', exact: true }).click();
    await expect(page.getByText('Password reset successful! You can now log in.', { exact: true })).toBeVisible();
  });

  test('Forgot password error: no user found with email', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill('unknownuser@gmail.com');
    await page.getByRole('button', { name: 'Send recovery code', exact: true }).click();
    await expect(page.getByText('No users found with that email address.', { exact: true })).toBeVisible();
  });

  test('Forgot password error: invalid recovery code', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code', exact: true }).click();
    await page.waitForTimeout(1000);
    await page.getByPlaceholder('Recovery code').fill('000000');
    await page.getByRole('button', { name: 'Verify Code', exact: true }).click();
    await expect(page.getByText('Invalid recovery code', { exact: true })).toBeVisible();
  });

  test('Routes inexistantes redirigent vers /login', async ({ page }) => {
    await page.goto(`${BASE_URL}/nonexistentroute`);
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('Routes protégées inaccessibles sans login redirigent vers /login', async ({ page }) => {
    await page.goto(`${BASE_URL}/social`);
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });
});

test.describe('Posts and Comments CRUD', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
  });

  test('Create post with description and two images', async ({ page }) => {
    await page.getByRole('button', { name: '+', exact: false }).click();
    await page.getByPlaceholder('Description').fill('My first post');
    await page.getByPlaceholder('Image URL (optional)').fill('http://image1.jpg');
    await page.getByText('Add image', { exact: true }).click();
    const imageInputs = page.getByPlaceholder('Image URL (optional)');
    await imageInputs.nth(1).fill('http://image2.jpg');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    const post = page.locator('div.post').filter({ hasText: 'My first post' }).first();
    await expect(post).toBeVisible();
  });

  test('Create post negative: empty description does not create new post', async ({ page }) => {
    const lastPost = page.locator('div.post').first();
    const lastText = await lastPost.textContent();
    await page.getByRole('button', { name: '+', exact: false }).click();
    await page.getByPlaceholder('Description').fill('');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const newLastPost = page.locator('div.post').first();
    const newText = await newLastPost.textContent();
    expect(newText).toBe(lastText);
  });

  test('Update post: change description and remove one image', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My first post' }).first();
    await post.getByRole('button', { name: 'Update Post', exact: true }).click();
    const descriptionInput = page.getByPlaceholder('Description');
    await descriptionInput.fill('My updated post');
    const removeButtons = page.locator('button.remove-image');
    await removeButtons.first().click();
    await page.getByRole('button', { name: 'Update', exact: true }).click();
    const updatedPost = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await expect(updatedPost).toBeVisible();
  });

  test('Update post negative: empty description does not update post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await post.getByRole('button', { name: 'Update Post', exact: true }).click();
    const descriptionInput = page.getByPlaceholder('Description');
    await descriptionInput.fill('');
    await page.getByRole('button', { name: 'Update', exact: true }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfterReload = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await expect(postAfterReload).toBeVisible();
  });

  test('Create comment on post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentBox = post.getByRole('textbox', { name: 'Add a comment...' }).first();
    await commentBox.fill('My first comment');
    await commentBox.press('Enter');
    const commentInput = post.locator('input.update-comment').first();
    await expect(commentInput).toHaveValue('My first comment');
  });

  test('Create comment negative: empty comment does not add new comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInputBefore = post.locator('input.update-comment').first();
    const valueBefore = await commentInputBefore.inputValue();
    const commentBox = post.getByRole('textbox', { name: 'Add a comment...' }).first();
    await commentBox.fill('');
    await commentBox.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfterReload = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInputAfter = postAfterReload.locator('input.update-comment').first();
    const valueAfter = await commentInputAfter.inputValue();
    expect(valueAfter).toBe(valueBefore);
  });

  test('Update comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    await commentInput.fill('My updated comment');
    await commentInput.press('Enter');
    await expect(commentInput).toHaveValue('My updated comment');
  });

  test('Update comment negative: empty update does not change comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    const valueBefore = await commentInput.inputValue();
    await commentInput.fill('');
    await commentInput.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfterReload = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInputAfter = postAfterReload.locator('input.update-comment').first();
    const valueAfter = await commentInputAfter.inputValue();
    expect(valueAfter).toBe(valueBefore);
  });

  test('Delete comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    const commentText = await commentInput.inputValue();
    await post.locator('button.delete-comment').first().click();
    await expect(post).not.toContainText(commentText);
  });

  test('Delete post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await post.getByRole('button', { name: 'Delete Post', exact: true }).click();
    await page.locator('button.delete-btn').click();
    await expect(page.locator('div.post').filter({ hasText: 'My updated post' }).first()).not.toBeVisible();
  });
});

test('Delete test user account', async ({ page }) => {
  await page.goto(`${BASE_URL}/login`);
  await page.getByPlaceholder('Email').fill(EMAIL);
  await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await page.waitForURL(/\/social/);
  await page.getByRole('button', { name: 'Delete Account', exact: true }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page).toHaveURL(`${BASE_URL}/login`);
});