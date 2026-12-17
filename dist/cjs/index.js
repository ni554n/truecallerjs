"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPrivacyRegion = exports.getKnownDomainForCountry = exports.APP_VERSION = exports.LoginStatus = exports.normalizeApiError = exports.TruecallerApiError = exports.createDevice = exports.exchangeCredentials = exports.checkCredentials = exports.getCrossDomainToken = exports.getAccountPhoneNumbers = exports.Format = exports.bulkSearch = exports.search = exports.verifyOtp = exports.login = void 0;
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
const login_js_1 = require("./login.js");
Object.defineProperty(exports, "login", { enumerable: true, get: function () { return login_js_1.login; } });
const verifyOtp_js_1 = require("./verifyOtp.js");
Object.defineProperty(exports, "verifyOtp", { enumerable: true, get: function () { return verifyOtp_js_1.verifyOtp; } });
const search_js_1 = require("./search.js");
Object.defineProperty(exports, "search", { enumerable: true, get: function () { return search_js_1.search; } });
Object.defineProperty(exports, "bulkSearch", { enumerable: true, get: function () { return search_js_1.bulkSearch; } });
Object.defineProperty(exports, "Format", { enumerable: true, get: function () { return search_js_1.Format; } });
const credentials_js_1 = require("./credentials.js");
Object.defineProperty(exports, "getAccountPhoneNumbers", { enumerable: true, get: function () { return credentials_js_1.getAccountPhoneNumbers; } });
Object.defineProperty(exports, "getCrossDomainToken", { enumerable: true, get: function () { return credentials_js_1.getCrossDomainToken; } });
Object.defineProperty(exports, "checkCredentials", { enumerable: true, get: function () { return credentials_js_1.checkCredentials; } });
Object.defineProperty(exports, "exchangeCredentials", { enumerable: true, get: function () { return credentials_js_1.exchangeCredentials; } });
const device_js_1 = require("./device.js");
Object.defineProperty(exports, "createDevice", { enumerable: true, get: function () { return device_js_1.createDevice; } });
const errors_js_1 = require("./errors.js");
Object.defineProperty(exports, "TruecallerApiError", { enumerable: true, get: function () { return errors_js_1.TruecallerApiError; } });
Object.defineProperty(exports, "normalizeApiError", { enumerable: true, get: function () { return errors_js_1.normalizeApiError; } });
const status_js_1 = require("./status.js");
Object.defineProperty(exports, "LoginStatus", { enumerable: true, get: function () { return status_js_1.LoginStatus; } });
const network_js_1 = require("./network.js");
Object.defineProperty(exports, "APP_VERSION", { enumerable: true, get: function () { return network_js_1.APP_VERSION; } });
Object.defineProperty(exports, "getKnownDomainForCountry", { enumerable: true, get: function () { return network_js_1.getKnownDomainForCountry; } });
Object.defineProperty(exports, "getPrivacyRegion", { enumerable: true, get: function () { return network_js_1.getPrivacyRegion; } });
const truecallerjs = {
    login: login_js_1.login,
    verifyOtp: verifyOtp_js_1.verifyOtp,
    search: search_js_1.search,
    bulkSearch: search_js_1.bulkSearch,
    getAccountPhoneNumbers: credentials_js_1.getAccountPhoneNumbers,
    getCrossDomainToken: credentials_js_1.getCrossDomainToken,
    checkCredentials: credentials_js_1.checkCredentials,
    exchangeCredentials: credentials_js_1.exchangeCredentials,
    createDevice: device_js_1.createDevice,
};
exports.default = truecallerjs;
