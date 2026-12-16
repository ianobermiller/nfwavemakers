import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  NO_CLUB_NOTICE_STORAGE_KEY,
  noClubNoticeWhen,
  readNoClubNoticeDismissed,
  writeNoClubNoticeDismissed,
} from './noClubNotice.ts';

void test('before January 12 the note announces the upcoming meeting', () => {
  // Tuesday, December 15, 2026, afternoon Eastern (EST, UTC-5)
  assert.equal(noClubNoticeWhen(new Date('2026-12-15T18:00:00Z')), 'upcoming');
  // Monday night Eastern is still the day before
  assert.equal(noClubNoticeWhen(new Date('2027-01-12T04:59:00Z')), 'upcoming');
});

void test('on January 12 Eastern the note says today', () => {
  assert.equal(noClubNoticeWhen(new Date('2027-01-12T05:00:00Z')), 'today');
  // 11:59 p.m. Eastern is 04:59 UTC the next calendar day
  assert.equal(noClubNoticeWhen(new Date('2027-01-13T04:59:00Z')), 'today');
});

void test('the note is gone at midnight Eastern on Wednesday, January 13', () => {
  assert.equal(noClubNoticeWhen(new Date('2027-01-13T05:00:00Z')), null);
  assert.equal(noClubNoticeWhen(new Date('2027-01-19T15:00:00Z')), null);
});

void test('closing the note is remembered under the January 12 key', () => {
  const saved = new Map<string, string>();
  const storage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => {
      saved.set(key, value);
    },
  };

  assert.equal(NO_CLUB_NOTICE_STORAGE_KEY, 'nfw-no-club-notice:2027-01-12');
  assert.equal(readNoClubNoticeDismissed(storage), false);
  writeNoClubNoticeDismissed(storage);
  assert.equal(saved.get(NO_CLUB_NOTICE_STORAGE_KEY), 'dismissed');
  assert.equal(readNoClubNoticeDismissed(storage), true);
});
