import type { LoginResponse } from "./login.js";
/** Fields of the login() response that verifyOtp() needs. */
type LoginRequestInfo = Pick<LoginResponse, "requestId" | "domain">;
/** Response of /v1/verifyOnboardingOtp (TokenResponseDto). */
interface VerifyOtpResponse {
    status?: number;
    message?: string | null;
    installationId?: string | null;
    ttl?: number | null;
    userId?: number | null;
    suspended?: boolean | null;
    phones?: unknown[];
    domain?: string | null;
    [key: string]: unknown;
}
/**
 * Verifying mobile number with OTP
 *
 * @name truecallerjs.verifyOtp
 * @function verifyOtp
 * @param {string} phonenumber - Phone number in international format.
 * @param {Object} json_data - JSON response of the login(phonenumber) function.
 * @param {string} otp - 6-digit OTP.
 * @returns {Promise<Object>} - JSON output containing the installationId.
 *
 * Follow this documentation for more details: https://github.com/sumithemmadi/truecallerjs/tree/main/docs
 */
declare function verifyOtp(phonenumber: string, json_data: LoginRequestInfo, otp: string): Promise<VerifyOtpResponse>;
export { verifyOtp };
export type { VerifyOtpResponse, LoginRequestInfo };
