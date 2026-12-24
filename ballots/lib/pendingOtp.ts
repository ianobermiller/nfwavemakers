import { z } from 'zod';
import { pendingOtpStorageKey, type PendingOtp } from './pendingOtpStorage.ts';

const pendingOtpSchema = z.object({ email: z.email(), otpId: z.string().min(1) });

export function readPendingOtp(): PendingOtp | undefined {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(pendingOtpStorageKey) ?? 'null');
    const result = pendingOtpSchema.safeParse(saved);
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}
