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

import { login } from "./login.js";
import { verifyOtp } from "./verifyOtp.js";
import { search, bulkSearch, Format } from "./search.js";
import {
  getAccountPhoneNumbers,
  getCrossDomainToken,
  checkCredentials,
  exchangeCredentials,
} from "./credentials.js";
import { createDevice } from "./device.js";
import { TruecallerApiError, normalizeApiError } from "./errors.js";
import { LoginStatus } from "./status.js";
import {
  APP_VERSION,
  getKnownDomainForCountry,
  getPrivacyRegion,
} from "./network.js";

export {
  login,
  verifyOtp,
  search,
  bulkSearch,
  Format,
  getAccountPhoneNumbers,
  getCrossDomainToken,
  checkCredentials,
  exchangeCredentials,
  createDevice,
  TruecallerApiError,
  normalizeApiError,
  LoginStatus,
  APP_VERSION,
  getKnownDomainForCountry,
  getPrivacyRegion,
};

export type { LoginOptions, LoginResponse } from "./login.js";
export type { VerifyOtpResponse, LoginRequestInfo } from "./verifyOtp.js";
export type {
  SearchData,
  BulkSearchOptions,
  BulkSearchData,
  Data,
  Address,
  InternetAddress,
  CountryDetails,
} from "./search.js";
export type {
  DecodedContact,
  DecodedPhone,
  DecodedAddress,
  DecodedInternetAddress,
  DecodedSpamInfo,
  DecodedSenderId,
  DecodedSource,
  DecodedEmployment,
  DecodedSearchWarning,
  DecodedCommentsStats,
} from "./protobuf.js";
export type {
  TemporaryTokenResponse,
  CheckCredentialsOptions,
  CheckCredentialsResponse,
  ExchangeCredentialsResponse,
  AccountPhoneNumber,
  AccountPhoneNumbersResponse,
} from "./credentials.js";
export type { DeviceIdentity, DeviceModel } from "./device.js";
export type { ApiErrorBody, TruecallerApiErrorOptions } from "./errors.js";
export type { LoginStatusCode } from "./status.js";
export type { KnownDomain, PrivacyRegion } from "./network.js";

const truecallerjs = {
  login,
  verifyOtp,
  search,
  bulkSearch,
  getAccountPhoneNumbers,
  getCrossDomainToken,
  checkCredentials,
  exchangeCredentials,
  createDevice,
};

export default truecallerjs;
