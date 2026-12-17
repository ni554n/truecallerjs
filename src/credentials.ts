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

import { device as defaultDevice, type DeviceIdentity } from "./data/phones.js";
import {
  accountBaseUrl,
  applyAuth,
  baseHeaders,
  generateDeviceId,
  requestJson,
  requireCredential,
} from "./network.js";

interface TemporaryTokenResponse {
  token?: string | null;
  ttl?: number | null;
}

interface CheckCredentialsOptions {
  reason?:
    | "received_unauthorized"
    | "restored_from_account_manager"
    | "restored_from_autobackup"
    | "restored_from_file";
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
async function getCrossDomainToken(
  installationId: string,
  domain?: string,
): Promise<TemporaryTokenResponse> {
  const auth = applyAuth(baseHeaders(), {}, requireCredential(installationId));
  return requestJson<TemporaryTokenResponse>(
    `${accountBaseUrl(domain)}/v1/token/crossDomain`,
    {
      method: "GET",
      headers: auth.headers,
      params: auth.params,
    },
  );
}

/**
 * Mirrors db.a / fb.m: POST /v2.2/credentials/check
 */
async function checkCredentials(
  installationId: string,
  options: CheckCredentialsOptions = {},
): Promise<CheckCredentialsResponse> {
  const auth = applyAuth(baseHeaders(), {}, requireCredential(installationId));
  return requestJson<CheckCredentialsResponse>(
    `${accountBaseUrl(options.domain)}/v2.2/credentials/check`,
    {
      method: "POST",
      headers: auth.headers,
      params: auth.params,
      body: {
        reason: options.reason ?? "received_unauthorized",
        device: {
          deviceId:
            options.device?.deviceId ??
            options.deviceId ??
            generateDeviceId(16),
          model: options.device?.model ?? options.model ?? defaultDevice.model,
          manufacturer:
            options.device?.manufacturer ??
            options.manufacturer ??
            defaultDevice.manufacturer,
        },
        endpoint: null,
      },
    },
  );
}

/**
 * Mirrors db.c / fb.i: POST /v1/credentials/exchange
 */
async function exchangeCredentials(
  installationId: string,
  domain?: string,
): Promise<ExchangeCredentialsResponse> {
  return requestJson<ExchangeCredentialsResponse>(
    `${accountBaseUrl(domain)}/v1/credentials/exchange`,
    {
      method: "POST",
      headers: baseHeaders(),
      body: { installationId: requireCredential(installationId) },
    },
  );
}

/**
 * Mirrors gb.h: GET /v1/phoneNumbers. Returns the phone numbers registered to
 * the account, including each number's country, which is needed to search
 * national-format numbers after importing an installationId.
 */
async function getAccountPhoneNumbers(
  installationId: string,
  domain?: string,
): Promise<AccountPhoneNumbersResponse> {
  const auth = applyAuth(baseHeaders(), {}, requireCredential(installationId));
  return requestJson<AccountPhoneNumbersResponse>(
    `${accountBaseUrl(domain)}/v1/phoneNumbers`,
    {
      method: "GET",
      headers: auth.headers,
      params: auth.params,
    },
  );
}

export {
  getAccountPhoneNumbers,
  getCrossDomainToken,
  checkCredentials,
  exchangeCredentials,
};
export type {
  TemporaryTokenResponse,
  CheckCredentialsOptions,
  CheckCredentialsResponse,
  ExchangeCredentialsResponse,
  AccountPhoneNumber,
  AccountPhoneNumbersResponse,
};
