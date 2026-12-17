export declare const APP_VERSION = "26.48.7";
export declare const APP_VERSION_CODE = 2648007;
export declare const APP_MAJOR_VERSION = 26;
export declare const APP_MINOR_VERSION = 48;
export declare const APP_BUILD_VERSION = 7;
export declare const APP_STORE = "GOOGLE_PLAY";
export declare const CLIENT_SECRET = "lvc22mp3l1sfv6ujg83rd17btt";
export declare const DEFAULT_OS_VERSION = "10";
export declare const USER_AGENT: string;
export type KnownDomain = "eu" | "noneu";
/**
 * Maps the domain value returned by the account API / KnownDomain enum
 * to the regional endpoint variant.
 */
export declare function normalizeDomain(domain?: string | null): KnownDomain | undefined;
/**
 * Resolves the KnownDomain equivalent used by jsg.b from a country code.
 * Region-1 countries use the EU domain, everything else uses noneu.
 */
export declare function getKnownDomainForCountry(countryCode?: string | null): KnownDomain;
/**
 * KnownEndpoints.ACCOUNT regional host. The plain account.truecaller.com
 * hostname (KnownEndpoints.url()) does not resolve; the app routes to the
 * regional host through KnownDomain (account-eu / account-noneu).
 */
export declare function accountBaseUrl(domain?: string | null): string;
/**
 * KnownEndpoints.SEARCH base URL. Without an explicit domain the plain
 * search5.truecaller.com host is used; regional domains rewrite to
 * search5-eu / search5-noneu.
 */
export declare function searchBaseUrl(domain?: string | null): string;
/** Privacy regions accepted by the account backend (SendTokenRequestDto). */
export type PrivacyRegion = "region-1" | "region-c" | "region-za" | "region-br" | "region-2";
/**
 * Privacy region sent in SendTokenRequestDto. Mirrors kly.f -> qh00.b in the
 * APK, whose precedence is: Region C (US, consent-gated) > ZA > BR > Region 1 >
 * Region 2 (rest of world).
 *
 * Region C only applies to US numbers once the user has accepted the Region C
 * terms in-app ("region_c_accepted"). A library caller cannot assert that
 * consent, so US defaults to region-2; pass `{ regionCConsent: true }` to opt a
 * US number into region-c explicitly.
 */
export declare function getPrivacyRegion(countryCode?: string | null, options?: {
    regionCConsent?: boolean;
}): PrivacyRegion;
/**
 * Random lowercase hex device ID, like Settings.Secure.ANDROID_ID. Uses the
 * Web Crypto API (available in Node >=18, Workers, Deno, Bun and browsers).
 */
export declare function generateDeviceId(length?: number): string;
export interface DeviceInfo {
    manufacturer: string;
    model: string;
}
export interface InstallationDetails {
    language: string;
    device: {
        deviceId: string;
        osName: string;
        osVersion: string;
        manufacturer: string;
        model: string;
        language: string;
        simSerials?: string[];
        mobileServices: string[];
        extVerificationAppInstalled?: string[] | null;
    };
    app: {
        majorVersion: number;
        minorVersion: number;
        buildVersion: number;
        store: string;
        updatedStore?: string;
    };
    storeVersion: {
        majorVersion: number;
        minorVersion: number;
        buildVersion: number;
    };
    sims?: unknown[] | null;
}
export declare function buildInstallationDetails(device: DeviceInfo, options?: {
    deviceId?: string;
    osVersion?: string;
    language?: string;
}): InstallationDetails;
export declare function baseHeaders(extra?: Record<string, string>): Record<string, string>;
/**
 * Mirrors zh4: the bearer header and encoding=json are attached together,
 * and only when a token is available.
 */
export declare function applyAuth(headers: Record<string, string>, params: Record<string, string | number>, token?: string | null): {
    headers: Record<string, string>;
    params: Record<string, string | number>;
};
/**
 * Throws before any network call when no credential was supplied, instead of
 * sending an unauthenticated request that the API rejects.
 */
export declare function requireCredential(value: string | null | undefined, name?: string): string;
export interface JsonRequestOptions {
    method?: "GET" | "POST" | "PUT";
    headers?: Record<string, string>;
    params?: Record<string, string | number>;
    body?: unknown;
}
/**
 * Minimal `fetch`-based JSON transport used by the account/onboarding and
 * credentials endpoints. Using the WHATWG `fetch` API (instead of axios) keeps
 * the core library free of Node-only dependencies so it runs natively on
 * Cloudflare Workers, Deno, Bun and browsers as well as Node.js (>=18).
 */
export declare function requestJson<T = unknown>(url: string, options?: JsonRequestOptions): Promise<T>;
