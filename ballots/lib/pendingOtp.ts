import { z } from 'zod';

const storageKey = 'ballots-pending-otp';
const pendingOtpSchema = z.object({ email: z.email(), otpId: z.string().min(1) });
type PendingOtp = z.infer<typeof pendingOtpSchema>;

export function readPendingOtp(): PendingOtp | undefined {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    const result = pendingOtpSchema.safeParse(saved);
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

export function savePendingOtp(pending: PendingOtp): void {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(pending));
  } catch {
    // Sign-in still works when the browser disallows storage.
  }
}

export function clearPendingOtp(): void {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    // Storage may be unavailable in private or restricted browser contexts.
  }
}
