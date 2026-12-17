import { type DeviceIdentity } from "./data/phones.js";
interface LoginResponse {
    status: number;
    message?: string | null;
    domain?: string | null;
    parsedPhoneNumber?: number | null;
    parsedCountryCode?: string | null;
    requestId?: string | null;
    method?: string | null;
    tokenTtl?: number | null;
    ttl?: number | null;
    pattern?: string | null;
    installationId?: string | null;
    userId?: number | null;
    suspended?: boolean | null;
    phones?: unknown[];
    accessTokenDetails?: unknown;
    [key: string]: unknown;
}
interface LoginOptions {
    domain?: string;
    /**
     * Persistent device identity from `createDevice()`. Reuse the same one for
     * every call on an account; it overrides deviceId/manufacturer/model.
     */
    device?: DeviceIdentity;
    deviceId?: string;
    manufacturer?: string;
    model?: string;
    osVersion?: string;
    sequenceNo?: number;
    changeNumber?: boolean;
    tcToken?: string;
    token?: string;
    /** Explicit privacy region override (e.g. "region-c" for consenting US users). */
    region?: string;
    /** Opt a US number into Region C (requires in-app consent on a real device). */
    regionCConsent?: boolean;
}
/**
 * Login to Truecaller.
 *
 * @param {string} phoneNumber - Phone number in international format.
 * @param {LoginOptions} options - Optional device/domain overrides.
 * @returns {Promise<LoginResponse>} - Promise that resolves to the login response containing the requestId used for OTP verification.
 */
declare function login(phoneNumber: string, options?: LoginOptions): Promise<LoginResponse>;
export { login };
export type { LoginOptions, LoginResponse };
