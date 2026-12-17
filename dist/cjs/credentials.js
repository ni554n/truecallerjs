"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.exchangeCredentials = exports.checkCredentials = exports.getCrossDomainToken = exports.getAccountPhoneNumbers = void 0;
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
const phones_js_1 = require("./data/phones.js");
const network_js_1 = require("./network.js");
/**
 * Mirrors v670: GET /v1/token/crossDomain
 */
async function getCrossDomainToken(installationId, domain) {
    const auth = (0, network_js_1.applyAuth)((0, network_js_1.baseHeaders)(), {}, (0, network_js_1.requireCredential)(installationId));
    return (0, network_js_1.requestJson)(`${(0, network_js_1.accountBaseUrl)(domain)}/v1/token/crossDomain`, {
        method: "GET",
        headers: auth.headers,
        params: auth.params,
    });
}
exports.getCrossDomainToken = getCrossDomainToken;
/**
 * Mirrors db.a / fb.m: POST /v2.2/credentials/check
 */
async function checkCredentials(installationId, options = {}) {
    const auth = (0, network_js_1.applyAuth)((0, network_js_1.baseHeaders)(), {}, (0, network_js_1.requireCredential)(installationId));
    return (0, network_js_1.requestJson)(`${(0, network_js_1.accountBaseUrl)(options.domain)}/v2.2/credentials/check`, {
        method: "POST",
        headers: auth.headers,
        params: auth.params,
        body: {
            reason: options.reason ?? "received_unauthorized",
            device: {
                deviceId: options.device?.deviceId ??
                    options.deviceId ??
                    (0, network_js_1.generateDeviceId)(16),
                model: options.device?.model ?? options.model ?? phones_js_1.device.model,
                manufacturer: options.device?.manufacturer ??
                    options.manufacturer ??
                    phones_js_1.device.manufacturer,
            },
            endpoint: null,
        },
    });
}
exports.checkCredentials = checkCredentials;
/**
 * Mirrors db.c / fb.i: POST /v1/credentials/exchange
 */
async function exchangeCredentials(installationId, domain) {
    return (0, network_js_1.requestJson)(`${(0, network_js_1.accountBaseUrl)(domain)}/v1/credentials/exchange`, {
        method: "POST",
        headers: (0, network_js_1.baseHeaders)(),
        body: { installationId: (0, network_js_1.requireCredential)(installationId) },
    });
}
exports.exchangeCredentials = exchangeCredentials;
/**
 * Mirrors gb.h: GET /v1/phoneNumbers. Returns the phone numbers registered to
 * the account, including each number's country, which is needed to search
 * national-format numbers after importing an installationId.
 */
async function getAccountPhoneNumbers(installationId, domain) {
    const auth = (0, network_js_1.applyAuth)((0, network_js_1.baseHeaders)(), {}, (0, network_js_1.requireCredential)(installationId));
    return (0, network_js_1.requestJson)(`${(0, network_js_1.accountBaseUrl)(domain)}/v1/phoneNumbers`, {
        method: "GET",
        headers: auth.headers,
        params: auth.params,
    });
}
exports.getAccountPhoneNumbers = getAccountPhoneNumbers;
