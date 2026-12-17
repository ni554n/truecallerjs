#!/usr/bin/env node
"use strict";
/*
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
*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const yargs_1 = __importDefault(require("yargs"));
const helpers_1 = require("yargs/helpers");
const fs_1 = __importDefault(require("fs"));
const chalk_1 = __importDefault(require("chalk"));
const path_1 = __importDefault(require("path"));
const inquirer_1 = __importDefault(require("inquirer"));
const awesome_phonenumber_1 = require("awesome-phonenumber");
const os_1 = __importDefault(require("os"));
const json_colorizer_1 = __importDefault(require("json-colorizer"));
const login_js_1 = require("./login.js");
const verifyOtp_js_1 = require("./verifyOtp.js");
const search_js_1 = require("./search.js");
const credentials_js_1 = require("./credentials.js");
const device_js_1 = require("./device.js");
const countries_js_1 = require("./data/countries.js");
const status_js_1 = require("./status.js");
const authDirPath = path_1.default.join(os_1.default.homedir(), ".config", "truecallerjs");
const requestFilePath = path_1.default.join(authDirPath, "request.json");
const authKeyFilePath = path_1.default.join(authDirPath, "authkey.json");
// ---------------------------------------------------------------- storage --
/** Create ~/.config/truecallerjs readable by the current user only. */
function ensureAuthDir() {
    fs_1.default.mkdirSync(authDirPath, { recursive: true, mode: 0o700 });
    try {
        fs_1.default.chmodSync(authDirPath, 0o700);
    }
    catch {
        // Not supported on every filesystem (e.g. some Windows setups).
    }
}
/**
 * Write a credential file readable by the current user only. The file holds
 * the installationId, which is effectively the account's login.
 */
function writeSecretJson(filePath, value) {
    ensureAuthDir();
    fs_1.default.writeFileSync(filePath, JSON.stringify(value, null, 3), { mode: 0o600 });
    try {
        fs_1.default.chmodSync(filePath, 0o600); // tighten files created by older versions
    }
    catch {
        // Not supported on every filesystem.
    }
}
function readJson(filePath) {
    if (!fs_1.default.existsSync(filePath)) {
        return undefined;
    }
    try {
        return JSON.parse(fs_1.default.readFileSync(filePath, "utf8"));
    }
    catch {
        return undefined;
    }
}
function errorMessage(error, fallback) {
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return fallback;
}
function fail(message) {
    console.error(chalk_1.default.red(message));
    process.exit(1);
}
function isCountryCode(value) {
    return typeof value === "string" && value.toUpperCase() in countries_js_1.countries;
}
/** The account's own country, used for national-format numbers. */
function accountCountry(auth) {
    const candidates = [
        auth.countryCode,
        auth.phones?.[0]?.countryCode,
        auth.parsedCountryCode,
    ];
    const found = candidates.find(isCountryCode);
    return found?.toUpperCase();
}
function loadAuthKey() {
    const auth = readJson(authKeyFilePath);
    if (!auth?.installationId) {
        fail("Please login to your account (truecallerjs login), or import an InstallationId (truecallerjs login -i).");
    }
    // Tighten permissions on files written by older versions.
    try {
        fs_1.default.chmodSync(authKeyFilePath, 0o600);
    }
    catch {
        // ignore
    }
    return auth;
}
/**
 * Country to send with a search. Explicit --country wins, then the account's
 * country, then (for international numbers) the number's own country.
 */
function resolveSearchCountry(auth, override, numbers) {
    if (override !== undefined) {
        if (!isCountryCode(override)) {
            fail(`Unknown country code "${String(override)}". Use an ISO code such as IN or US.`);
        }
        return override.toUpperCase();
    }
    const fromAccount = accountCountry(auth);
    if (fromAccount) {
        return fromAccount;
    }
    const fromNumber = numbers
        .map((n) => (0, awesome_phonenumber_1.parsePhoneNumber)(n.trim()))
        .find((pn) => pn.valid)?.regionCode;
    if (fromNumber && numbers.every((n) => n.trim().startsWith("+"))) {
        return fromNumber;
    }
    fail("Your account's country is unknown, so national-format numbers cannot be searched.\n" +
        "Pass --country <ISO code> (e.g. --country IN), use +international numbers, or re-import with: truecallerjs login -i");
}
// ------------------------------------------------------------------ login --
async function importInstallationId() {
    const answer = await inquirer_1.default.prompt({
        type: "input",
        name: "installationId",
        message: "Enter your InstallationId :",
        validate: async (input) => {
            const value = String(input).trim();
            if (value.length === 0) {
                return "InstallationId cannot be empty.";
            }
            if (/\s/.test(value)) {
                return "InstallationId cannot contain spaces.";
            }
            return true;
        },
    });
    const installationId = String(answer.installationId).trim();
    const existing = readJson(authKeyFilePath) ?? {};
    // Find the account's country (and domain) from the account API. Try the
    // non-EU host first, then the EU host.
    let phones;
    let domain;
    for (const candidate of ["noneu", "eu"]) {
        try {
            const result = await (0, credentials_js_1.getAccountPhoneNumbers)(installationId, candidate);
            if (result.phones && result.phones.length > 0) {
                phones = [...result.phones].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
                domain = candidate;
                break;
            }
        }
        catch {
            // Try the next host; fall back to asking the user below.
        }
    }
    let countryCode = phones?.map((p) => p.countryCode).find(isCountryCode);
    if (countryCode) {
        console.log(chalk_1.default.gray(`Account country detected: ${countryCode.toUpperCase()}`));
    }
    else {
        const asked = await inquirer_1.default.prompt({
            type: "input",
            name: "countryCode",
            message: "Could not detect your account's country. Enter its ISO code (e.g. IN, US) :",
            validate: async (input) => isCountryCode(String(input).trim()) ||
                "Enter a valid ISO country code.",
        });
        countryCode = String(asked.countryCode).trim();
    }
    writeSecretJson(authKeyFilePath, {
        ...existing,
        installationId,
        countryCode: countryCode.toUpperCase(),
        ...(phones ? { phones } : {}),
        ...(domain ? { domain } : {}),
        device: existing.device ?? (0, device_js_1.createDevice)(),
    });
    console.log(chalk_1.default.green("InstallationId saved successfully."));
}
async function otpLogin() {
    console.log(chalk_1.default.yellow.bold("Login\n\n Enter mobile number in International Format\n Example : ") +
        chalk_1.default.magenta("+919912345678") +
        ".\n");
    const inputNumber = await inquirer_1.default.prompt({
        type: "input",
        name: "phonenumber",
        message: "Enter your phone number :",
        validate: async (input) => {
            const check = (0, awesome_phonenumber_1.parsePhoneNumber)(String(input).trim());
            if (!String(input).trim().startsWith("+")) {
                return "Enter the number in international format, starting with +";
            }
            return check.valid || "Invalid Phone Number";
        },
    });
    const pn = (0, awesome_phonenumber_1.parsePhoneNumber)(String(inputNumber.phonenumber).trim());
    const e164 = String(pn.number?.e164);
    let response;
    const previous = readJson(requestFilePath);
    if (previous && `+${previous.parsedPhoneNumber}` === e164) {
        console.log(chalk_1.default.magenta("\nPrevious request was found for this mobile number.\n"));
        const reuse = await inquirer_1.default.prompt({
            type: "confirm",
            name: "status",
            message: "Do you want to enter previous OTP ",
        });
        if (reuse.status) {
            response = previous;
        }
    }
    const isNewRequest = response === undefined;
    if (!response) {
        const device = readJson(authKeyFilePath)?.device ?? (0, device_js_1.createDevice)();
        try {
            console.log(chalk_1.default.yellow(`Sending OTP to ${chalk_1.default.green(e164)}.`));
            response = { ...(await (0, login_js_1.login)(e164, { device })), device };
        }
        catch (error) {
            fail(errorMessage(error, "An error occurred while sending OTP."));
        }
    }
    switch (response.status) {
        case status_js_1.LoginStatus.TOKEN_SENT:
        case status_js_1.LoginStatus.TOKEN_PENDING:
            break;
        case status_js_1.LoginStatus.ATTESTATION_REQUIRED:
            console.log(chalk_1.default.red("Truecaller requires Play Integrity attestation before sending the OTP."));
            console.log(chalk_1.default.yellow("Import an InstallationId from the Truecaller app instead: truecallerjs login -i"));
            if (response.requestId) {
                console.log(chalk_1.default.gray(`requestId: ${response.requestId}`));
            }
            return;
        case status_js_1.LoginStatus.REQUEST_ID_LIMIT_REACHED:
        case status_js_1.LoginStatus.PHONE_NUMBER_LIMIT_REACHED:
        case status_js_1.LoginStatus.PHONE_NUMBER_BLOCKED_REUSE:
        case status_js_1.LoginStatus.VERIFICATION_FAILED_THROTTLED:
            fs_1.default.rmSync(requestFilePath, { force: true });
            fail("You have exceeded the limit of verification attempts.\nPlease try again after some time.");
            break;
        case status_js_1.LoginStatus.PHONE_NUMBER_BLOCKED:
        case status_js_1.LoginStatus.NUMBER_BLOCKED:
            fail("This phone number is blocked by Truecaller.");
            break;
        case status_js_1.LoginStatus.ALREADY_VERIFIED:
        case status_js_1.LoginStatus.ALREADY_VERIFIED_SAME_PHONE_NUMBER:
            if (response.installationId) {
                saveLogin(response, response.device, pn.regionCode);
                return;
            }
            fail("This number is already verified on another installation. Import its InstallationId with: truecallerjs login -i");
            break;
        default:
            if (response.message !== "Sent") {
                fail(response.message
                    ? `${response.message} (status ${response.status})`
                    : `Unexpected response (status ${response.status}).`);
            }
    }
    writeSecretJson(requestFilePath, response);
    if (isNewRequest) {
        console.log(chalk_1.default.green("OTP sent successfully."));
    }
    const token = await inquirer_1.default.prompt({
        type: "input",
        name: "otp",
        message: "Enter Received OTP:",
        validate: async (input) => /^\d{6}$/.test(String(input).trim()) || "Enter a valid 6-digit OTP.",
    });
    let verified;
    try {
        verified = await (0, verifyOtp_js_1.verifyOtp)(e164, response, String(token.otp).trim());
    }
    catch (error) {
        fail(errorMessage(error, "An error occurred while verifying the OTP."));
    }
    if ((verified.status === status_js_1.LoginStatus.VERIFIED ||
        verified.status === status_js_1.LoginStatus.SUCCESS_NOT_STORED ||
        verified.status === status_js_1.LoginStatus.ALREADY_VERIFIED) &&
        !verified.suspended &&
        verified.installationId) {
        saveLogin({ ...verified, domain: verified.domain ?? response.domain }, response.device, pn.regionCode);
        fs_1.default.rmSync(requestFilePath, { force: true });
        return;
    }
    if (verified.suspended) {
        fail("Oops... Your account is suspended by Truecaller.");
    }
    switch (verified.status) {
        case status_js_1.LoginStatus.TOKEN_INVALID:
            fail(`! Invalid OTP. Enter the 6-digit OTP received on ${e164}.`);
            break;
        case status_js_1.LoginStatus.TOKEN_RETRY_LIMIT_REACHED:
            fs_1.default.rmSync(requestFilePath, { force: true });
            fail(`Retries limit exceeded for ${e164}. Request a new OTP later.`);
            break;
        case status_js_1.LoginStatus.TOKEN_TIMED_OUT:
            fs_1.default.rmSync(requestFilePath, { force: true });
            fail("The OTP has expired. Run truecallerjs login again.");
            break;
        case status_js_1.LoginStatus.VERIFICATION_FAILED:
        case status_js_1.LoginStatus.VERIFICATION_FAILED_THROTTLED:
            fail("Verification failed. Please try again later.");
            break;
        default:
            fail(verified.message
                ? String(verified.message)
                : JSON.stringify(verified, null, 4));
    }
}
function saveLogin(result, device, regionCode) {
    const existing = readJson(authKeyFilePath) ?? {};
    const installationId = String(result.installationId);
    writeSecretJson(authKeyFilePath, {
        ...result,
        countryCode: regionCode,
        device: device ?? existing.device ?? (0, device_js_1.createDevice)(),
    });
    console.log(chalk_1.default.yellow.bold("Your installationId: ") + chalk_1.default.green(installationId));
    console.log(chalk_1.default.green("Logged in successfully."));
}
// ----------------------------------------------------------------- output --
function printJson(value, raw, color) {
    const text = raw ? JSON.stringify(value) : JSON.stringify(value, null, 2);
    if (!color) {
        console.log(text);
        return;
    }
    console.log((0, json_colorizer_1.default)(JSON.stringify(value), {
        pretty: !raw,
        colors: {
            STRING_KEY: "blue",
            STRING_LITERAL: "green",
            NUMBER_LITERAL: "magenta",
        },
    }));
}
// -------------------------------------------------------------------- main --
const runCLI = async () => {
    const args = (0, yargs_1.default)((0, helpers_1.hideBin)(process.argv))
        .usage("Usage: \n$0  login (Login to truecaller).\n$0  login -i (Import InstallationId).\n$0 -s [number] (command to search a number).")
        .option("search", {
        alias: "s",
        description: "To search caller name and related information of a number",
        type: "string",
    })
        .option("raw", {
        alias: "r",
        description: "Print's raw output",
        type: "boolean",
    })
        .option("bulksearch", {
        alias: "bs",
        description: "Make a bulk number search (comma-separated numbers)",
        type: "string",
    })
        .option("name", {
        alias: "n",
        description: "Print's user name of phone number ",
        type: "boolean",
    })
        .option("email", {
        alias: "e",
        description: "Print's email assigned to the phonenumber",
        type: "boolean",
    })
        .option("json", { description: "print's  output in json", type: "boolean" })
        .option("xml", { description: "print's  output in XML", type: "boolean" })
        .option("yaml", { description: "Print's  output in YAML", type: "boolean" })
        .option("text", {
        description: "Print's  output as plain text(TXT)",
        type: "boolean",
    })
        .option("nc", {
        alias: "no_color",
        description: "Print without color",
        type: "boolean",
    })
        .option("country", {
        alias: "c",
        description: "Country (ISO code) for national-format numbers; defaults to your account's country",
        type: "string",
    })
        .option("retry", {
        description: "Retries when rate limited (HTTP 429)",
        type: "number",
        default: 0,
    })
        .option("installationid", {
        alias: "i",
        description: "Show your InstallationId (use with login to import and save one)",
        type: "boolean",
    })
        .option("verbose", {
        alias: "v",
        description: "Show additional information",
        type: "count",
    })
        .help()
        .alias("help", "h")
        .parseSync();
    const color = !args.nc;
    const retry = Number.isFinite(args.retry) ? Math.max(0, args.retry) : 0;
    if (args._[0] === "login" && args.s === undefined && args.bs === undefined) {
        if (args.i) {
            await importInstallationId();
        }
        else {
            await otpLogin();
        }
        return;
    }
    if (args.s !== undefined && args.bs === undefined && !args.i) {
        const auth = loadAuthKey();
        const number = String(args.s);
        let result;
        try {
            result = await (0, search_js_1.search)({
                number,
                countryCode: resolveSearchCountry(auth, args.country, [number]),
                installationId: String(auth.installationId),
                domain: auth.domain ?? undefined,
                retry,
            });
        }
        catch (error) {
            fail(errorMessage(error, "An error occurred."));
        }
        if (args.json && !args.xml && !args.text && !args.yaml) {
            printJson(result.json(), Boolean(args.r), color);
        }
        else if (args.xml && !args.json && !args.text && !args.yaml) {
            console.log(result.xml(color));
        }
        else if (args.yaml && !args.xml && !args.text && !args.json) {
            console.log(result.yaml(color));
        }
        else if (args.text || args.json || args.xml || args.yaml) {
            console.log(result.text(color, true));
        }
        else if (args.n && !args.e) {
            console.log(args.r
                ? result.getName()
                : `${chalk_1.default.blue.bold("Name")}  :  ${chalk_1.default.green(result.getName())}`);
        }
        else if (args.e && !args.n) {
            console.log(args.r
                ? result.getEmailId()
                : `${chalk_1.default.blue.bold("Email")}  :  ${chalk_1.default.green(result.getEmailId())}`);
        }
        else {
            console.log(result.text(color, true));
        }
        return;
    }
    if (args.bs !== undefined && !args.i) {
        const auth = loadAuthKey();
        const numbers = String(args.bs).split(",");
        try {
            const result = await (0, search_js_1.bulkSearch)({
                numbers,
                countryCode: resolveSearchCountry(auth, args.country, numbers),
                installationId: String(auth.installationId),
                domain: auth.domain ?? undefined,
                retry,
            });
            printJson(result, Boolean(args.r), color);
        }
        catch (error) {
            fail(errorMessage(error, "An error occurred."));
        }
        return;
    }
    if (args.i && args.s === undefined) {
        const auth = loadAuthKey();
        if (args.r) {
            console.log(auth.installationId);
        }
        else if (!color) {
            console.log("Your InstallationId : " + auth.installationId);
        }
        else {
            console.log(chalk_1.default.blue.bold("Your InstallationId") +
                " : " +
                chalk_1.default.green(auth.installationId));
        }
        return;
    }
    console.log(`Usage:
${chalk_1.default.green("truecallerjs")} login (Login to truecaller).
${chalk_1.default.green("truecallerjs")} login -i (Import InstallationId).
${chalk_1.default.green("truecallerjs")} -s [number] (command to search a number).

Run ${chalk_1.default.green("truecallerjs --help")} for all options.

  Repository => https://github.com/sumithemmadi/truecallerjs
  `);
};
runCLI().catch((error) => {
    fail(errorMessage(error, "An unexpected error occurred."));
});
