/** Last Eastern calendar day the announcement stays on the site. */
const VISIBLE_THROUGH = '2027-01-12';

/** Dismissal is stored only for this announcement, not a later one. */
export const NO_CLUB_NOTICE_STORAGE_KEY = `nfw-no-club-notice:${VISIBLE_THROUGH}`;

const DISMISSED = 'dismissed';

export function readNoClubNoticeDismissed(storage: Pick<Storage, 'getItem'>): boolean {
  try {
    return storage.getItem(NO_CLUB_NOTICE_STORAGE_KEY) === DISMISSED;
  } catch {
    return false;
  }
}

export function writeNoClubNoticeDismissed(storage: Pick<Storage, 'setItem'>): void {
  storage.setItem(NO_CLUB_NOTICE_STORAGE_KEY, DISMISSED);
}

const easternDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export type NoClubNoticeWhen = 'upcoming' | 'today';

/**
 * Which announcement headline to show, or null once Tuesday, January 12, 2027
 * has ended in Eastern time.
 */
export function noClubNoticeWhen(now: Date = new Date()): NoClubNoticeWhen | null {
  const day = easternDate.format(now);
  if (day > VISIBLE_THROUGH) return null;
  return day === VISIBLE_THROUGH ? 'today' : 'upcoming';
}
