export const pendingOtpStorageKey = 'ballots-pending-otp';

export interface PendingOtp {
  email: string;
  otpId: string;
}

export function savePendingOtp(pending: PendingOtp): void {
  try {
    sessionStorage.setItem(pendingOtpStorageKey, JSON.stringify(pending));
  } catch {
    // Sign-in still works when the browser disallows storage.
  }
}

export function clearPendingOtp(): void {
  try {
    sessionStorage.removeItem(pendingOtpStorageKey);
  } catch {
    // Storage may be unavailable in private or restricted browser contexts.
  }
}
