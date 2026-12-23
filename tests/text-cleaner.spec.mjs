// The Text Cleaner's tests
import { test, expect, toolTests } from '../.site/tests/kit/common.mjs';

toolTests({ name: 'Text Cleaner' });

test('Quick clean tidies spaces, and Undo puts them back', async ({ page }) => {
	await page.goto('./');
	await page.fill('#text', 'Too   many    spaces  ');
	await page.click('#quick-clean');
	await expect(page.locator('#text')).toHaveValue('Too many spaces');
	await page.click('#undo');
	await expect(page.locator('#text')).toHaveValue('Too   many    spaces  ');
});

test('find and replace', async ({ page }) => {
	await page.goto('./');
	await page.fill('#text', 'one cat, two cat');
	await page.fill('#find-text', 'cat');
	await page.fill('#replace-with', 'dog');
	await page.locator('#replace-form').evaluate(form => form.requestSubmit());
	await expect(page.locator('#text')).toHaveValue('one dog, two dog');
});
