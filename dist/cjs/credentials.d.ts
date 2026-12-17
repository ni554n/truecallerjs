import { type DeviceIdentity } from "./data/phones.js";
interface TemporaryTokenResponse {
    token?: string | null;
    ttl?: number | null;
}
interface CheckCredentialsOptions {
    reason?: "received_unauthorized" | "restored_from_account_manager" | "restored_from_autobackup" | "restored_from_file";
    /** Persistent device identity from `createDevice()`; overrides the fields below. */
    device?: DeviceIdentity;
    deviceId?: string;
    model?: string;
    manufacturer?: string;
    domain?: string;
}
interface CheckCredentialsResponse {
    domain?: string | null;
    installationId?: string | null;
    ttl?: number | null;
    nextCallDuration?: number | null;
    nextSuspensionCheck?: unknown;
    suspended?: boolean | null;
    userId?: number | null;
    [key: string]: unknown;
}
interface AccountPhoneNumber {
    countryCode?: string | null;
    phoneNumber?: number | null;
    priority?: number | null;
}
interface AccountPhoneNumbersResponse {
    phones?: AccountPhoneNumber[] | null;
    [key: string]: unknown;
}
interface ExchangeCredentialsResponse {
    domain?: string | null;
    installationId?: string | null;
    state?: string | null;
    ttl?: number | null;
    [key: string]: unknown;
}
/**
 * Mirrors v670: GET /v1/token/crossDomain
 */
declare function getCrossDomainToken(installationId: string, domain?: string): Promise<TemporaryTokenResponse>;
/**
 * Mirrors db.a / fb.m: POST /v2.2/credentials/check
 */
declare function checkCredentials(installationId: string, options?: CheckCredentialsOptions): Promise<CheckCredentialsResponse>;
/**
 * Mirrors db.c / fb.i: POST /v1/credentials/exchange
 */
declare function exchangeCredentials(installationId: string, domain?: string): Promise<ExchangeCredentialsResponse>;
/**
 * Mirrors gb.h: GET /v1/phoneNumbers. Returns the phone numbers registered to
 * the account, including each number's country, which is needed to search
 * national-format numbers after importing an installationId.
 */
declare function getAccountPhoneNumbers(installationId: string, domain?: string): Promise<AccountPhoneNumbersResponse>;
export { getAccountPhoneNumbers, getCrossDomainToken, checkCredentials, exchangeCredentials, };
export type { TemporaryTokenResponse, CheckCredentialsOptions, CheckCredentialsResponse, ExchangeCredentialsResponse, AccountPhoneNumber, AccountPhoneNumbersResponse, };
