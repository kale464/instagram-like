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

  test('Login with wrong email or password shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('Email').fill('wrongemail@gmail.com');
    await page.getByPlaceholder('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page.getByText('Wrong email or password', { exact: true })).toBeVisible();
  });

  test('Create account with existing email and username shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email and username already exists.', { exact: true })).toBeVisible();
  });

  test('Create account with existing email shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('newuser');
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this email already exists.', { exact: true })).toBeVisible();
  });

  test('Create account with existing username shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/create-account`);
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Email').fill('newemail@gmail.com');
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Create Account', exact: true }).click();
    await expect(page.getByText('An account with this username already exists.', { exact: true })).toBeVisible();
  });

  test('Forgot password flow with recovery code and reset password', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('link', { name: 'Forgot Password', exact: false }).click();
    await expect(page).toHaveURL(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await page.waitForTimeout(1000);
    const response = await request.get('http://mailhog:8025/api/v2/messages');
    const body = await response.json();
    const lastEmail = body.items[0];
    const content = lastEmail.Content.Body;
    const codeMatch = content.match(/\d{6}/);
    const code = codeMatch ? codeMatch[0] : '';
    await page.getByPlaceholder('Recovery code').fill(code);
    await page.getByRole('button', { name: 'Verify Code' }).click();
    await page.getByPlaceholder('New Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByText('Password reset successful! You can now log in.', { exact: true })).toBeVisible();
  });

  test('Forgot password with unknown email shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill('unknownemail@gmail.com');
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await expect(page.getByText('No users found with that email address.', { exact: true })).toBeVisible();
  });

  test('Forgot password with invalid recovery code shows exact error', async ({ page }) => {
    await page.goto(`${BASE_URL}/forgot-password`);
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByRole('button', { name: 'Send recovery code' }).click();
    await page.getByPlaceholder('Recovery code').fill('000000');
    await page.getByRole('button', { name: 'Verify Code' }).click();
    await expect(page.getByText('Invalid recovery code', { exact: true })).toBeVisible();
  });

  test('Non-existent routes redirect to /login', async ({ page }) => {
    await page.goto(`${BASE_URL}/non-existent-route`);
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('Protected routes redirect to /login when not authenticated', async ({ page }) => {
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
    await page.getByPlaceholder('Image URL (optional)').fill('http://image1.com/img1.jpg');
    await page.getByRole('button', { name: 'Add image' }).click();
    const imageInputs = page.getByPlaceholder('Image URL (optional)');
    await imageInputs.nth(1).fill('http://image2.com/img2.jpg');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    const post = page.locator('div.post').filter({ hasText: 'My first post' }).first();
    await expect(post).toBeVisible();
  });

  test('Create post with empty description does not create new post', async ({ page }) => {
    const lastPost = await page.locator('div.post').first();
    const lastText = await lastPost.textContent();
    await page.getByRole('button', { name: '+', exact: false }).click();
    await page.getByPlaceholder('Description').fill('');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const currentLastPost = await page.locator('div.post').first();
    const currentText = await currentLastPost.textContent();
    expect(currentText).toBe(lastText);
  });

  test('Update post description and remove one image', async ({ page }) => {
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

  test('Update post with empty description does not change post', async ({ page }) => {
    const post = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const oldText = await post.textContent();
    await post.getByRole('button', { name: 'Update Post', exact: true }).click();
    await page.getByPlaceholder('Description').fill('');
    await page.getByRole('button', { name: 'Update', exact: true }).click();
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').filter({ hasText: 'My updated post' }).first();
    const newText = await postAfter.textContent();
    expect(newText).toBe(oldText);
  });

  test('Create comment on first post', async ({ page }) => {
    const post = page.locator('div.post').first();
    const commentBox = post.getByPlaceholder('Add a comment...');
    await commentBox.fill('My first comment');
    await commentBox.press('Enter');
    const firstCommentInput = post.locator('input.update-comment').first();
    await expect(firstCommentInput).toHaveValue('My first comment');
  });

  test('Create comment with empty description does not add comment', async ({ page }) => {
    const post = page.locator('div.post').first();
    const firstCommentInput = post.locator('input.update-comment').first();
    const oldValue = await firstCommentInput.inputValue();
    const commentBox = post.getByPlaceholder('Add a comment...');
    await commentBox.fill('');
    await commentBox.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').first();
    const firstCommentInputAfter = postAfter.locator('input.update-comment').first();
    const newValue = await firstCommentInputAfter.inputValue();
    expect(newValue).toBe(oldValue);
  });

  test('Update comment on first post', async ({ page }) => {
    const post = page.locator('div.post').first();
    const firstCommentInput = post.locator('input.update-comment').first();
    await firstCommentInput.fill('My updated comment');
    await firstCommentInput.press('Enter');
    await expect(firstCommentInput).toHaveValue('My updated comment');
  });

  test('Update comment with empty value does not change comment', async ({ page }) => {
    const post = page.locator('div.post').first();
    const firstCommentInput = post.locator('input.update-comment').first();
    const oldValue = await firstCommentInput.inputValue();
    await firstCommentInput.fill('');
    await firstCommentInput.press('Enter');
    await page.reload();
    await page.getByPlaceholder('Email').fill(EMAIL);
    await page.getByPlaceholder('Password').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await page.waitForURL(/\/social/);
    const postAfter = page.locator('div.post').first();
    const firstCommentInputAfter = postAfter.locator('input.update-comment').first();
    const newValue = await firstCommentInputAfter.inputValue();
    expect(newValue).toBe(oldValue);
  });

  test('Delete comment on first post', async ({ page }) => {
    const post = page.locator('div.post').first();
    const firstCommentInput = post.locator('input.update-comment').first();
    const commentText = await firstCommentInput.inputValue();
    const deleteButton = post.locator('button.delete-comment').first();
    await deleteButton.click();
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