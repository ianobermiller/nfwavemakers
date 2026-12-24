const OFFER_KEY = 'ballots_offer_passkey';

/** Mark the next signed-in visit to offer saving a passkey. */
export function schedulePasskeyOffer(): void {
  try {
    sessionStorage.setItem(OFFER_KEY, '1');
  } catch {
    // Private mode or blocked storage — skip the offer.
  }
}

export function clearPasskeyOffer(): void {
  try {
    sessionStorage.removeItem(OFFER_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function offerIsPending(): boolean {
  try {
    return sessionStorage.getItem(OFFER_KEY) === '1';
  } catch {
    return false;
  }
}
