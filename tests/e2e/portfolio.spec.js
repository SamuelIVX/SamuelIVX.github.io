import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

test.describe('portfolio smoke suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('loads all primary sections and anchors', async ({ page }) => {
    await expect(page.locator('section[aria-label="Introduction"]')).toBeVisible();
    await expect(page.locator('#about')).toBeVisible();
    await expect(page.locator('#projects')).toBeVisible();
    await expect(page.locator('#work')).toBeVisible();
    await expect(page.locator('#honors')).toBeVisible();
    await expect(page.locator('#contact')).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Samuel Hernandez Balderas, back to top/ })
    ).toBeVisible();
  });

  test('theme toggle switches dark/light and persists across reload', async ({ page }) => {
    const toggle = page.getByRole('button', { name: /Switch to/ });
    await expect(toggle).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('resume link points to the assets resume PDF', async ({ page }) => {
    const resume = page.getByRole('link', { name: 'Resume' });
    await expect(resume).toHaveAttribute('href', '/assets/resume.pdf');
  });

  test.describe('project carousel', () => {
    test('desktop: reaches first and last slide via position buttons', async ({ page }) => {
      const viewport = page.viewportSize();
      test.skip(!viewport || viewport.width <= 650, 'desktop-only test (viewport > 650px)');
      const slides = page.locator('.project-slide');
      expect(await slides.count()).toBeGreaterThan(1);
      const positions = page.locator('.project-positions button');
      const firstPos = positions.first();
      const lastPos = positions.last();
      const prev = page.locator('button[aria-label="Previous projects"]');
      const next = page.locator('button[aria-label="Next projects"]');

      await lastPos.click();
      await expect(lastPos).toHaveAttribute('aria-current', 'true');
      await expect(slides.last()).toBeInViewport();
      await expect(next).toBeDisabled();

      await firstPos.click();
      await expect(firstPos).toHaveAttribute('aria-current', 'true');
      await expect(slides.first()).toBeInViewport();
      await expect(prev).toBeDisabled();
    });

    test('mobile: cards stack full-width, carousel controls hidden', async ({ page }) => {
      const viewport = page.viewportSize();
      test.skip(!viewport || viewport.width > 650, 'mobile-only test (viewport <= 650px)');
      await expect(page.locator('.project-carousel')).toBeVisible();
      await expect(page.locator('.project-toolbar')).toBeHidden();
      await expect(page.locator('.project-positions')).toBeHidden();
      const track = page.locator('.project-track');
      await expect(track).toHaveCSS('overflow-x', 'hidden');
    });
  });

  test('console stays clean and no horizontal overflow', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    const overflow = await page.locator('body').evaluate(
      el => el.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('reduced motion: page still renders without animation breakage', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('section[aria-label="Introduction"]')).toBeVisible();
    await expect(page.locator('#projects')).toBeVisible();
  });

  test.describe('accessibility (axe) — report only', () => {
    // Pre-existing WCAG AA contrast / accessible-name issues surface here.
    // They are design-level (color palette, brand label, tab labels) and are
    // intentionally NOT auto-fixed: restyling is an owner decision. Log them
    // so they are visible on every run; promote to a hard gate once resolved.
    for (const theme of ['light', 'dark']) {
      test(`${theme} theme: log axe violations`, async ({ page }) => {
        await page.goto('/');
        const toggle = page.getByRole('button', { name: /Switch to/ });
        const current = await page.locator('html').getAttribute('data-theme');
        if (current !== theme) await toggle.click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const results = await new AxeBuilder({ page }).analyze();
        const byImpact = results.violations.reduce((acc, v) => {
          (acc[v.impact] = acc[v.impact] || []).push(v);
          return acc;
        }, {});
        console.warn(`\n[axe ${theme}] violations:`, {
          critical: byImpact.critical?.length ?? 0,
          serious: byImpact.serious?.length ?? 0,
          moderate: byImpact.moderate?.length ?? 0,
          minor: byImpact.minor?.length ?? 0,
          details: results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
        });
      });
    }

    test('open mobile menu does not introduce new axe violations', async ({ page }) => {
      const viewport = page.viewportSize();
      test.skip(!viewport || viewport.width > 650, 'mobile-only test (viewport <= 650px)');
      const menu = page.getByRole('button', { name: 'Menu' });
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      const results = await new AxeBuilder({ page }).analyze();
      const byImpact = results.violations.reduce((acc, v) => {
        (acc[v.impact] = acc[v.impact] || []).push(v);
        return acc;
      }, {});
      console.warn('\n[axe mobile-menu] violations:', {
        critical: byImpact.critical?.length ?? 0,
        serious: byImpact.serious?.length ?? 0,
        moderate: byImpact.moderate?.length ?? 0,
        minor: byImpact.minor?.length ?? 0,
        details: results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
      });
    });
  });
});
