"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginStatus = void 0;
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
/**
 * Status codes returned in the `status` field of the onboarding responses
 * (/v3/sendOnboardingOtp and /v1/verifyOnboardingOtp), taken from
 * com.truecaller.account.network.TokenResponseDto / TokenErrorResponseDto.
 */
exports.LoginStatus = {
    TOKEN_SENT: 1,
    VERIFIED: 2,
    ALREADY_VERIFIED: 3,
    REQUEST_ID_LIMIT_REACHED: 4,
    PHONE_NUMBER_LIMIT_REACHED: 5,
    PHONE_NUMBER_BLOCKED_REUSE: 6,
    TOKEN_RETRY_LIMIT_REACHED: 7,
    TOKEN_TIMED_OUT: 8,
    TOKEN_PENDING: 9,
    TOKEN_INVALID: 11,
    SUCCESS_NOT_STORED: 12,
    PHONE_NUMBER_BLOCKED: 21,
    NUMBER_MISMATCH: 24,
    ALREADY_VERIFIED_SAME_PHONE_NUMBER: 700,
    ATTESTATION_REQUIRED: 20001,
    VERIFICATION_FAILED_THROTTLED: 20002,
    VERIFICATION_FAILED: 20003,
    INVALID_BODY_FORMAT: 40001,
    APPLICATION_NOT_SUPPORTED: 40002,
    INVALID_PHONE_NUMBER: 40003,
    CLIENT_SECRET_WRONG: 40004,
    NUMBER_ALREADY_REGISTERED: 40011,
    INCORRECT_PRIVACY_SELECTION: 40012,
    NUMBER_BLOCKED: 40106,
    MOBILE_SERVICES_MISSING: 40302,
    SERVICE_UNAVAILABLE: 40306,
    VERIFICATION_UNAVAILABLE_LEGAL: 45101,
    INTERNAL_SERVER_ERROR: 50002,
};
