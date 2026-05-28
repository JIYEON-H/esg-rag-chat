import { test, expect } from '@playwright/test';

// Mock the backend API response before each test
// This avoids real OpenAI API calls and makes tests fast and free
test.beforeEach(async ({ page }) => {
    await page.route('http://localhost:3001/api/chat', async route => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                answer: 'By 2030, Microsoft aims to become carbon negative.',
            }),
        });
    });
});

test.describe('ESG Chat UI', () => {
    test('should load the page with initial assistant message', async ({ page }) => {
        await page.goto('/');

        // Check header is visible
        await expect(page.getByText('ESG Report Chat')).toBeVisible();

        // Check initial assistant greeting is visible
        await expect(page.getByText("Hello! I'm your ESG analyst assistant.")).toBeVisible();
    });

    test('should show suggested questions', async ({ page }) => {
        await page.goto('/');

        await expect(
            page.getByText("What are Microsoft's carbon emission goals for 2030?")
        ).toBeVisible();
    });

    test('should disable Send button when input is empty', async ({ page }) => {
        await page.goto('/');

        const sendButton = page.getByRole('button', { name: 'Send' });
        await expect(sendButton).toBeDisabled();
    });

    test('should enable Send button when input has text', async ({ page }) => {
        await page.goto('/');

        await page.getByPlaceholder("Ask about Microsoft's ESG report...").fill('What is the carbon goal?');

        const sendButton = page.getByRole('button', { name: 'Send' });
        await expect(sendButton).toBeEnabled();
    });

    test('should send message and display assistant response', async ({ page }) => {
        await page.goto('/');

        // Type and send a question
        await page.getByPlaceholder("Ask about Microsoft's ESG report...").fill('What is the carbon goal?');
        await page.getByRole('button', { name: 'Send' }).click();

        // User message should appear
        await expect(page.getByText('What is the carbon goal?')).toBeVisible();

        // Mocked assistant response should appear
        await expect(
            page.getByText('By 2030, Microsoft aims to become carbon negative.')
        ).toBeVisible();
    });

    test('should send message when Enter key is pressed', async ({ page }) => {
        await page.goto('/');

        const input = page.getByPlaceholder("Ask about Microsoft's ESG report...");
        await input.fill('What is the carbon goal?');
        await input.press('Enter');

        await expect(page.getByText('What is the carbon goal?')).toBeVisible();
    });

    test('should send message when a suggested question is clicked', async ({ page }) => {
        await page.goto('/');

        await page.getByText("What are Microsoft's carbon emission goals for 2030?").click();

        // The suggested question should appear as a user message
        await expect(
            page.getByText("What are Microsoft's carbon emission goals for 2030?").first()
        ).toBeVisible();
    });

    test('should clear input after sending a message', async ({ page }) => {
        await page.goto('/');

        const input = page.getByPlaceholder("Ask about Microsoft's ESG report...");
        await input.fill('What is the carbon goal?');
        await page.getByRole('button', { name: 'Send' }).click();

        // Input should be cleared after sending
        await expect(input).toHaveValue('');
    });
});