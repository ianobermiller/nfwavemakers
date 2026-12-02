import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import PocketBase from 'pocketbase';
import { fixtureBatch } from '../e2e/seed.ts';

await test('generated fixture IDs remain strings in PocketBase JSON view fields and preserve explicit cursor IDs', () => {
  const seed = fixtureBatch(new PocketBase('http://127.0.0.1:1'));
  for (let index = 0; index < 1000; index++) {
    const { id } = seed.create('ballots', { winner: 'aff' });
    assert.match(id, /^[a-z][a-z0-9]{14}$/);
    assert.throws(() => JSON.parse(id));
  }
  assert.equal(seed.create('debates', { id: '000000000000001' }).id, '000000000000001');
});
