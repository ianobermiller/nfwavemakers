import PocketBase from 'pocketbase';
import { test, expect } from './fixtures';
import { openAs } from './auth';
import { reviewScreenshot } from './screenshots';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`lesson typography covers Markdown and raw HTML in ${colorScheme}`, async ({
    page,
  }, info) => {
    const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    await admin
      .collection('_superusers')
      .authWithPassword(process.env['PB_SUPERUSER_EMAIL']!, process.env['PB_SUPERUSER_PASSWORD']!);
    const lesson = await admin.collection('lessons').getFirstListItem('number = 1');
    await admin.collection('lessons').update(lesson.id, {
      body: '### Section\n\nA **strong** paragraph with [a link](/about).\n\n<div title="a > b"><h4 class="existing">Raw heading</h4><p>Raw text</p></div>\n\n### Homework\n\nComplete the assignment.\n\n### Next section\n\nMore notes.',
    });
    await page.emulateMedia({ colorScheme });
    await openAs(
      page,
      process.env['E2E_STUDENT_EMAIL']!,
      `/lessons/${lesson['year']}/${lesson['number']}`,
    );
    const rawHeading = page.getByRole('heading', { name: 'Raw heading', exact: true });
    await expect(rawHeading).toHaveClass(/existing \S+/);
    await expect(rawHeading.locator('..')).toHaveAttribute('title', 'a > b');
    await expect(rawHeading).toHaveCSS('font-weight', '700');
    await expect(rawHeading).toHaveCSS(
      'color',
      colorScheme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(15, 45, 87)',
    );
    await expect(page.getByText('Raw text', { exact: true })).toHaveCSS('margin-bottom', '14px');
    await expect(page.getByRole('heading', { name: 'Section', exact: true })).toHaveCSS(
      'margin-top',
      '0px',
    );
    await expect(page.getByRole('heading', { name: 'Homework', exact: true })).toHaveCSS(
      'margin-top',
      '0px',
    );
    await expect(page.getByRole('heading', { name: 'Next section', exact: true })).toHaveCSS(
      'margin-top',
      '28px',
    );
    await page.getByText('Raw text', { exact: true }).hover();
    await expect(page.getByRole('link', { name: 'a link', exact: true })).toHaveCSS(
      'text-decoration-line',
      'underline',
    );
    if (colorScheme === 'dark')
      await reviewScreenshot(page, {
        path: info.outputPath('lesson-typography.png'),
        fullPage: true,
      });
  });
}
