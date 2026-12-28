/**
 * External dependencies
 */
const { test, expect } = require('@playwright/test');

/**
 * Internal dependencies
 */
const { hasAdminCredentials, loginAsAdmin, rest } = require('./admin-auth');
const { tabToFocus } = require('./utils');

const DESKTOP = 'desktop-chromium';
const SLUG = 'core-video-autoplay';
const SRC = '/isudev-e2e-video.webm';

// A two-second 16x16 clip, served by page.route(), so nothing is uploaded.
const WEBM = Buffer.from(
	[
		'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAJC',
		'EU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEe',
		'TbuMU6uEHFO7a1OsggIs7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
		'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
		'AAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAxV0GN',
		'TGF2ZjYwLjE2LjEwMUSJiECfQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYiFZ++J',
		'2ygmPJyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhB3NZQDgibCBELqBEJqBAhJU',
		'w2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDFzc9ZjwItjxYiF',
		'Z++J2ygmPGfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWj',
		'iERVUkFUSU9ORIeTMDA6MDA6MDIuMDAwMDAwMDAwAB9DtnVAh+eBAKO9gQAAgPAC',
		'AJ0BKhAAEAAARwiFhYiFhIgCAgJ1qgP4A/oCDU0YAP79bvP/45k3MMT/jm3/8WE8',
		'DijI//FRAKOVgQH0ALEBAAEQEAAYABhYL/QACAAAo5WBA+gAsQEAARAQABgAGFgv',
		'9AAIAACjlYEF3ACxAQABEBAAGAAYWC/0AAgAABxTu2uRu4+zgQC3iveBAfGCAZ/w',
		'gQM=',
	].join(''),
	'base64'
);

const fixture = { pageId: 0, pageLink: '', wasEnabled: false };

const video = (className, attrs, caption = '') =>
	[
		`<!-- wp:video ${JSON.stringify({ ...attrs, className })} -->`,
		`<figure class="wp-block-video ${className}"><video autoplay loop src="${SRC}"></video>${caption}</figure>`,
		'<!-- /wp:video -->',
	].join('\n');

const spacer =
	'<!-- wp:spacer {"height":"1500px"} --><div style="height:1500px" aria-hidden="true" class="wp-block-spacer"></div><!-- /wp:spacer -->';

const content = [
	video(
		'e2e-on',
		{ isudevAutoplay: true },
		'<figcaption class="wp-element-caption">A <strong>caption</strong></figcaption>'
	),
	video('e2e-off', {}),
	spacer,
	video('e2e-bare', { isudevAutoplay: true }),
	spacer,
].join('\n');

const isPaused = (locator) => locator.evaluate((el) => el.paused);

test.describe('Video autoplay', () => {
	test.skip(
		!hasAdminCredentials(),
		'No admin credentials: run the dev fixture, or set WP_ADMIN_USER and WP_ADMIN_PASS.'
	);

	test.describe.configure({ mode: 'serial' });

	test.beforeAll(async ({ browser }) => {
		const page = await browser.newPage();
		await loginAsAdmin(page);

		const { extensions } = await rest(
			page,
			'GET',
			'isudev-library/v1/extensions'
		);
		fixture.wasEnabled = extensions.find(
			({ slug }) => SLUG === slug
		).enabled;
		await rest(page, 'POST', `isudev-library/v1/extensions/${SLUG}`, {
			enabled: true,
		});

		const created = await rest(page, 'POST', 'wp/v2/pages', {
			title: 'E2E video autoplay',
			status: 'publish',
			content,
		});
		fixture.pageId = created.id;
		fixture.pageLink = created.link;

		await page.close();
	});

	test.afterAll(async ({ browser }) => {
		const page = await browser.newPage();
		await loginAsAdmin(page);

		if (fixture.pageId) {
			await rest(
				page,
				'DELETE',
				`wp/v2/pages/${fixture.pageId}?force=true`
			);
		}
		await rest(page, 'POST', `isudev-library/v1/extensions/${SLUG}`, {
			enabled: fixture.wasEnabled,
		});

		await page.close();
	});

	test.beforeEach(async ({ page }) => {
		await page.route(`**${SRC}`, (route) =>
			route.fulfill({ contentType: 'video/webm', body: WEBM })
		);
	});

	test('plays on screen, pauses off screen, resumes', async ({ page }) => {
		await page.goto(fixture.pageLink);
		const first = page.locator('.e2e-on video');
		const second = page.locator('.e2e-bare video');

		await first.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(first)).toBe(false);
		expect(await first.evaluate((el) => el.muted)).toBe(true);
		expect(await isPaused(second)).toBe(true);

		await second.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(second)).toBe(false);
		await expect.poll(() => isPaused(first)).toBe(true);
		await expect(page.locator('.e2e-on')).toHaveClass(/is-playing/);

		await first.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(first)).toBe(false);
	});

	test('a keyboard pause survives scrolling', async ({ page }) => {
		await page.goto(fixture.pageLink);
		const first = page.locator('.e2e-on video');
		const button = page.locator('.e2e-on figcaption button');

		await first.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(first)).toBe(false);
		const pauseLabel = await button.getAttribute('data-label-pause');
		const playLabel = await button.getAttribute('data-label-play');
		await expect(button).toHaveAttribute('aria-label', pauseLabel);

		expect(await tabToFocus(page, button, 60)).toBe(true);
		await page.keyboard.press('Enter');
		await expect(button).toHaveAttribute('aria-label', playLabel);
		expect(await isPaused(first)).toBe(true);

		const second = page.locator('.e2e-bare video');
		await second.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(second)).toBe(false);
		await first.scrollIntoViewIfNeeded();
		await page.waitForTimeout(300);
		expect(await isPaused(first)).toBe(true);

		await button.press('Space');
		await expect.poll(() => isPaused(first)).toBe(false);
		await expect(button).toHaveAttribute('aria-label', pauseLabel);
	});

	test('a pause from outside the button is kept too', async ({ page }) => {
		await page.goto(fixture.pageLink);
		const first = page.locator('.e2e-on video');

		await first.scrollIntoViewIfNeeded();
		await expect.poll(() => isPaused(first)).toBe(false);
		// What the native controls do.
		await first.evaluate((el) => el.pause());
		await expect(page.locator('.e2e-on')).not.toHaveClass(/is-playing/);
	});

	test('reduced motion starts only from the button', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto(fixture.pageLink);
		const first = page.locator('.e2e-on video');
		const button = page.locator('.e2e-on figcaption button');

		await first.scrollIntoViewIfNeeded();
		await page.waitForTimeout(300);
		expect(await isPaused(first)).toBe(true);

		await button.click();
		await expect.poll(() => isPaused(first)).toBe(false);
	});

	test('a video without the setting is left alone', async ({ page }) => {
		await page.goto(fixture.pageLink);

		const plain = page.locator('.e2e-off');
		await expect(plain).not.toHaveClass(/isudev-video/);
		await expect(plain.locator('button')).toHaveCount(0);
		await expect(plain.locator('video')).toHaveAttribute('autoplay', '');

		await page.goto('/');
		await expect(
			page.locator(`script[src*="extensions/${SLUG}/"]`)
		).toHaveCount(0);
	});

	test('the editor toggle saves the setting', async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== DESKTOP, 'Desktop editor only.');
		await loginAsAdmin(page);
		await page.goto(
			`/wp-admin/post.php?post=${fixture.pageId}&action=edit`
		);
		await page.waitForFunction(
			() =>
				window.wp?.data?.select('core/block-editor')?.getBlocks()
					.length > 0
		);
		await page.evaluate(() => {
			const { data } = window.wp;
			data.dispatch('core/preferences').set(
				'core/edit-post',
				'welcomeGuide',
				false
			);
			const blocks = data.select('core/block-editor').getBlocks();
			data.dispatch('core/block-editor').selectBlock(blocks[1].clientId);
			data.dispatch('core/edit-post').openGeneralSidebar(
				'edit-post/block'
			);
		});

		const toggle = page.locator(
			'.components-panel__body:has-text("Autoplay on screen") input[type="checkbox"]'
		);
		await expect(toggle).not.toBeChecked();
		await toggle.click();

		const state = await page.evaluate(() => {
			const { data, blocks } = window.wp;
			const all = data.select('core/block-editor').getBlocks();
			return {
				valid: all.every((block) => block.isValid),
				markup: blocks.serialize(all[1]),
			};
		});
		expect(state.valid).toBe(true);
		expect(state.markup).toContain('"isudevAutoplay":true');
	});
});
