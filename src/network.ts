// MIT License

// Copyright (c) 2021 Emmadi Sumith Kumar

// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:

// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.

// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import { createApiError, normalizeApiError } from "./errors.js";

// Aligned to the decompiled Truecaller Android client (Google Play build).
// BuildConfig.VERSION_NAME = "26.48.7", versionCode / lastUpdateInstallationVersion = 2648007.
export const APP_VERSION = "26.48.7";
export const APP_VERSION_CODE = 2648007;
export const APP_MAJOR_VERSION = 26;
export const APP_MINOR_VERSION = 48;
export const APP_BUILD_VERSION = 7;
export const APP_STORE = "GOOGLE_PLAY";
export const CLIENT_SECRET = "lvc22mp3l1sfv6ujg83rd17btt";
export const DEFAULT_OS_VERSION = "10";
export const USER_AGENT = `Truecaller/${APP_VERSION} (Android;${DEFAULT_OS_VERSION})`;

export type KnownDomain = "eu" | "noneu";

const REGION_1_COUNTRIES = new Set([
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
  "UK",
  "GB",
  "LI",
  "NO",
  "CH",
  "AD",
  "FO",
  "GI",
  "GG",
  "IM",
  "JE",
  "MC",
  "SM",
  "SJ",
  "VA",
  "AX",
  // Iceland is present in the APK's Region-1 list (defpackage/nuz.java case 13)
  // but was missing from the library.
  "IS",
]);

/**
 * Maps the domain value returned by the account API / KnownDomain enum
 * to the regional endpoint variant.
 */
export function normalizeDomain(
  domain?: string | null,
): KnownDomain | undefined {
  if (!domain) {
    return undefined;
  }
  const value = String(domain).trim().toLowerCase();
  if (value === "eu" || value === "region-1" || value === "domain_region_1") {
    return "eu";
  }
  if (
    value === "noneu" ||
    value === "region-2" ||
    value === "domain_other_regions"
  ) {
    return "noneu";
  }
  return undefined;
}

/**
 * Resolves the KnownDomain equivalent used by jsg.b from a country code.
 * Region-1 countries use the EU domain, everything else uses noneu.
 */
export function getKnownDomainForCountry(
  countryCode?: string | null,
): KnownDomain {
  return REGION_1_COUNTRIES.has(String(countryCode ?? "").toUpperCase())
    ? "eu"
    : "noneu";
}

/**
 * KnownEndpoints.ACCOUNT regional host. The plain account.truecaller.com
 * hostname (KnownEndpoints.url()) does not resolve; the app routes to the
 * regional host through KnownDomain (account-eu / account-noneu).
 */
export function accountBaseUrl(domain?: string | null): string {
  const normalized = normalizeDomain(domain) ?? "noneu";
  if (normalized === "eu") {
    return "https://account-eu.truecaller.com";
  }
  return "https://account-noneu.truecaller.com";
}

/**
 * KnownEndpoints.SEARCH base URL. Without an explicit domain the plain
 * search5.truecaller.com host is used; regional domains rewrite to
 * search5-eu / search5-noneu.
 */
export function searchBaseUrl(domain?: string | null): string {
  const normalized = normalizeDomain(domain);
  if (normalized === "eu") {
    return "https://search5-eu.truecaller.com";
  }
  if (normalized === "noneu") {
    return "https://search5-noneu.truecaller.com";
  }
  return "https://search5.truecaller.com";
}

/** Privacy regions accepted by the account backend (SendTokenRequestDto). */
export type PrivacyRegion =
  | "region-1"
  | "region-c"
  | "region-za"
  | "region-br"
  | "region-2";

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
export function getPrivacyRegion(
  countryCode?: string | null,
  options?: { regionCConsent?: boolean },
): PrivacyRegion {
  const country = String(countryCode ?? "").toUpperCase();
  if (options?.regionCConsent && country === "US") {
    return "region-c";
  }
  if (country === "ZA") {
    return "region-za";
  }
  if (country === "BR") {
    return "region-br";
  }
  if (REGION_1_COUNTRIES.has(country)) {
    return "region-1";
  }
  return "region-2";
}

/**
 * Random lowercase hex device ID, like Settings.Secure.ANDROID_ID. Uses the
 * Web Crypto API (available in Node >=18, Workers, Deno, Bun and browsers).
 */
export function generateDeviceId(length = 16): string {
  const bytes = new Uint8Array(Math.ceil(length / 2));
  globalThis.crypto.getRandomValues(bytes);
  let result = "";
  for (const byte of bytes) {
    result += byte.toString(16).padStart(2, "0");
  }
  return result.slice(0, length);
}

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

export function buildInstallationDetails(
  device: DeviceInfo,
  options?: {
    deviceId?: string;
    osVersion?: string;
    language?: string;
  },
): InstallationDetails {
  return {
    language: options?.language ?? "en",
    device: {
      deviceId: options?.deviceId ?? generateDeviceId(16),
      osName: "Android",
      osVersion: options?.osVersion ?? DEFAULT_OS_VERSION,
      manufacturer: device.manufacturer,
      model: device.model,
      language: options?.language ?? "en",
      mobileServices: ["GMS"],
    },
    app: {
      majorVersion: APP_MAJOR_VERSION,
      minorVersion: APP_MINOR_VERSION,
      buildVersion: APP_BUILD_VERSION,
      store: APP_STORE,
      updatedStore: APP_STORE,
    },
    storeVersion: {
      majorVersion: APP_MAJOR_VERSION,
      minorVersion: APP_MINOR_VERSION,
      buildVersion: APP_BUILD_VERSION,
    },
  };
}

export function baseHeaders(
  extra?: Record<string, string>,
): Record<string, string> {
  return {
    "content-type": "application/json; charset=UTF-8",
    "accept-encoding": "gzip",
    "user-agent": USER_AGENT,
    clientSecret: CLIENT_SECRET,
    ...extra,
  };
}

/**
 * Mirrors zh4: the bearer header and encoding=json are attached together,
 * and only when a token is available.
 */
export function applyAuth(
  headers: Record<string, string>,
  params: Record<string, string | number>,
  token?: string | null,
): {
  headers: Record<string, string>;
  params: Record<string, string | number>;
} {
  if (!token) {
    return { headers, params };
  }
  return {
    headers: {
      ...headers,
      Authorization: `Bearer ${token}`,
    },
    params: {
      ...params,
      encoding: "json",
    },
  };
}

/**
 * Throws before any network call when no credential was supplied, instead of
 * sending an unauthenticated request that the API rejects.
 */
export function requireCredential(
  value: string | null | undefined,
  name = "installationId",
): string {
  const credential = typeof value === "string" ? value.trim() : "";
  if (credential.length === 0) {
    throw new TypeError(
      `A Truecaller ${name} is required. Log in (or import an existing installationId) first.`,
    );
  }
  return credential;
}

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
export async function requestJson<T = unknown>(
  url: string,
  options: JsonRequestOptions = {},
): Promise<T> {
  const target = new URL(url);
  if (options.params) {
    for (const [key, value] of Object.entries(options.params)) {
      target.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
  };

  if (options.body !== undefined && init.method !== "GET") {
    init.body = JSON.stringify(options.body);
    if (!headers["content-type"] && !headers["Content-Type"]) {
      headers["content-type"] = "application/json; charset=UTF-8";
    }
  }

  let response: Response;
  try {
    response = await fetch(target, init);
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }

  const text = await response.text();
  let data: unknown = text;
  if (text.length > 0) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      // Leave the raw text in place; error handling below reports it.
    }
  } else {
    data = undefined;
  }

  if (!response.ok) {
    throw createApiError(
      response.status,
      response.statusText,
      response.headers,
      data,
    );
  }

  return data as T;
}
