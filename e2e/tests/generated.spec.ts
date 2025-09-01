import { test, expect } from '@playwright/test';

const BASE_URL = 'http://frontend:5173';
const EMAIL = 'testuser@gmail.com';
const PASSWORD = 'Pa$$w0rd123';
const NEW_PASSWORD = 'Pa$$w0rd1234';

test.describe('Authentication & Security', () => {
  test('Create account from /login and redirect to /social', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('link', { name: 'Create Account', exact: true }).click();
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

  test('Login error with wrong email or password', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('Email').fill('wrongemail@gmail.com');
    await page.getByPlaceholder('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page.getByText('Wrong email or password', { exact: true })).toBeVisible();
  });

  test('Create account error: email and username already exist', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email and username already exists.', { exact: true })).toBeVisible();
  });

  test('Create account error: email already exists', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('anotheruser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email already exists.', { exact: true })).toBeVisible();
  });

  test('Create account error: username already exists', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill('anotheremail@gmail.com');
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this username already exists.', { exact: true })).toBeVisible();
  });

  test('Forgot password flow with valid email and recovery code', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('link', { name: 'Forgot Password', exact: true }).click();
    await expect(page).toHaveURL(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await page.waitForTimeout(1000);
    const response = await request.get('http://mailhog:8025/api/v2/messages');
    const body = await response.json();
    const lastEmail = body.items[0];
    const content = lastEmail.Content.Body;
    const codeMatch = content.match(/\d{6}/);
    expect(codeMatch).not.toBeNull();
    const recoveryCode = codeMatch![0];
    await page.getByPlaceholder('Recovery code').fill(recoveryCode);
    await page.getByRole('button', { name: 'Verify Code' }).click();
    await page.getByPlaceholder('New password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByText('Password reset successful! You can now log in.', { exact: true })).toBeVisible();
  });

  test('Forgot password error: no users found with that email address', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill('unknownemail@gmail.com');
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await expect(page.getByText('No users found with that email address.', { exact: true })).toBeVisible();
  });

  test('Forgot password error: invalid recovery code', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await page.getByPlaceholder('Recovery code').fill('000000');
    await page.getByRole('button', { name: 'Verify Code' }).click();
    await expect(page.getByText('Invalid recovery code', { exact: true })).toBeVisible();
  });

  test('Routes inexistantes (404) redirect to /login', async ({ page }) => {
    await page.goto(`${BASE_URL}/nonexistentroute`);
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('Routes protégées inaccessible sans login redirect to /login', async ({ page }) => {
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
    await page.getByRole('button', { name: '+' }).click();
    await page.getByPlaceholder('Description').fill('My first post');
    await page.getByPlaceholder('Image URL (optional)').fill('http://image1.url');
    await page.getByRole('button', { name: 'Add image' }).click();
    const secondImageInput = page.getByPlaceholder('Image URL (optional)').nth(1);
    await secondImageInput.fill('http://image2.url');
    await page.getByRole('button', { name: 'Create' }).click();
    const post = page.locator('div.post').filter({ hasText: 'My first post' }).first();
    await expect(post).toBeVisible();
  });

  test('Create post with empty description does not create new post', async ({ page }) => {
    const lastPostBefore = await page.locator('div.post').first().textContent();
    await page.getByRole('button', { name: '+' }).click();
    await page.getByPlaceholder('Description').fill('');
    await page.getByRole('button', { name: 'Create' }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const lastPostAfter = await page.locator('div.post').first().textContent();
    expect(lastPostAfter).toBe(lastPostBefore);
  });

  test('Update post description and remove one image', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My first post' }).first();
    await post.getByRole('button', { name: 'Update Post', exact: true }).click();
    const descriptionInput = page.getByPlaceholder('Description');
    await descriptionInput.fill('My updated post');
    await page.locator('button.remove-image').first().click();
    await page.getByRole('button', { name: 'Update', exact: true }).click();
    const updatedPost = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await expect(updatedPost).toBeVisible();
  });

  test('Update post with empty description does not change post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await post.getByRole('button', { name: 'Update Post', exact: true }).click();
    const descriptionInput = page.getByPlaceholder('Description');
    await descriptionInput.fill('');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    await expect(postAfter).toBeVisible();
  });

  test('Create comment on post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentBox = post.getByRole('textbox', { name: 'Add a comment...' }).first();
    await commentBox.fill('My first comment');
    await commentBox.press('Enter');
    const commentInput = post.locator('input.update-comment').first();
    await expect(commentInput).toHaveValue('My first comment');
  });

  test('Create comment with empty description does not add comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentBox = post.getByRole('textbox', { name: 'Add a comment...' }).first();
    const lastCommentBefore = await post.locator('input.update-comment').first().inputValue();
    await commentBox.fill('');
    await commentBox.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const lastCommentAfter = await postAfter.locator('input.update-comment').first().inputValue();
    expect(lastCommentAfter).toBe(lastCommentBefore);
  });

  test('Update comment text', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    await commentInput.fill('My edited comment');
    await commentInput.press('Enter');
    await expect(commentInput).toHaveValue('My edited comment');
  });

  test('Update comment with empty text does not change comment', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    const commentBefore = await commentInput.inputValue();
    await commentInput.fill('');
    await commentInput.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentAfter = await postAfter.locator('input.update-comment').first().inputValue();
    expect(commentAfter).toBe(commentBefore);
  });

  test('Delete comment removes it from post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const commentInput = post.locator('input.update-comment').first();
    const commentText = await commentInput.inputValue();
    await post.locator('button.delete-comment').first().click();
    await expect(post.locator('input.update-comment').filter({ hasText: commentText })).not.toBeVisible();
  });

  test('Delete post removes it from page', async ({ page }) => {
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