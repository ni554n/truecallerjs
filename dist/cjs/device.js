"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDevice = void 0;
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
 * Create a new device identity (device ID plus a realistic Android model).
 *
 * The Android app keeps one identity per installation. Create one with this
 * function, store it next to your installationId, and pass it to `login()`
 * and `checkCredentials()` so every request presents the same device.
 */
function createDevice(model) {
    const picked = (0, phones_js_1.getRandomDevice)();
    return {
        deviceId: (0, network_js_1.generateDeviceId)(16),
        manufacturer: model?.manufacturer ?? picked.manufacturer,
        model: model?.model ?? picked.model,
    };
}
exports.createDevice = createDevice;
