import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cn } from './cn.ts';

void test('caller classes override shared control styles while preserving independent variants', () => {
  assert.equal(
    cn(
      'px-2 py-3 text-sm bg-white dark:bg-slate-800',
      false,
      {
        'px-4 text-lg': true,
      },
      ['dark:bg-slate-950', undefined],
    ),
    'py-3 bg-white px-4 text-lg dark:bg-slate-950',
  );
  assert.equal(cn('hover:bg-slate-50 bg-white', 'bg-nf-blue'), 'hover:bg-slate-50 bg-nf-blue');
});
