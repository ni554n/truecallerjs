#!/usr/bin/env node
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
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import fs from "fs";
import chalk from "chalk";
import path from "path";
import inquirer from "inquirer";
import { parsePhoneNumber } from "awesome-phonenumber";
import os from "os";
import colorizeJson from "json-colorizer";
import { login } from "./login.js";
import { verifyOtp } from "./verifyOtp.js";
import { search, bulkSearch } from "./search.js";
import { getAccountPhoneNumbers } from "./credentials.js";
import { createDevice } from "./device.js";
import { countries } from "./data/countries.js";
import { LoginStatus } from "./status.js";
const authDirPath = path.join(os.homedir(), ".config", "truecallerjs");
const requestFilePath = path.join(authDirPath, "request.json");
const authKeyFilePath = path.join(authDirPath, "authkey.json");
// ---------------------------------------------------------------- storage --
/** Create ~/.config/truecallerjs readable by the current user only. */
function ensureAuthDir() {
    fs.mkdirSync(authDirPath, { recursive: true, mode: 0o700 });
    try {
        fs.chmodSync(authDirPath, 0o700);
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
    fs.writeFileSync(filePath, JSON.stringify(value, null, 3), { mode: 0o600 });
    try {
        fs.chmodSync(filePath, 0o600); // tighten files created by older versions
    }
    catch {
        // Not supported on every filesystem.
    }
}
function readJson(filePath) {
    if (!fs.existsSync(filePath)) {
        return undefined;
    }
    try {
        return JSON.parse(fs.readFileSync(filePath, "utf8"));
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
    console.error(chalk.red(message));
    process.exit(1);
}
function isCountryCode(value) {
    return typeof value === "string" && value.toUpperCase() in countries;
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
        fs.chmodSync(authKeyFilePath, 0o600);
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
        .map((n) => parsePhoneNumber(n.trim()))
        .find((pn) => pn.valid)?.regionCode;
    if (fromNumber && numbers.every((n) => n.trim().startsWith("+"))) {
        return fromNumber;
    }
    fail("Your account's country is unknown, so national-format numbers cannot be searched.\n" +
        "Pass --country <ISO code> (e.g. --country IN), use +international numbers, or re-import with: truecallerjs login -i");
}
// ------------------------------------------------------------------ login --
async function importInstallationId() {
    const answer = await inquirer.prompt({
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
            const result = await getAccountPhoneNumbers(installationId, candidate);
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
        console.log(chalk.gray(`Account country detected: ${countryCode.toUpperCase()}`));
    }
    else {
        const asked = await inquirer.prompt({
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
        device: existing.device ?? createDevice(),
    });
    console.log(chalk.green("InstallationId saved successfully."));
}
async function otpLogin() {
    console.log(chalk.yellow.bold("Login\n\n Enter mobile number in International Format\n Example : ") +
        chalk.magenta("+919912345678") +
        ".\n");
    const inputNumber = await inquirer.prompt({
        type: "input",
        name: "phonenumber",
        message: "Enter your phone number :",
        validate: async (input) => {
            const check = parsePhoneNumber(String(input).trim());
            if (!String(input).trim().startsWith("+")) {
                return "Enter the number in international format, starting with +";
            }
            return check.valid || "Invalid Phone Number";
        },
    });
    const pn = parsePhoneNumber(String(inputNumber.phonenumber).trim());
    const e164 = String(pn.number?.e164);
    let response;
    const previous = readJson(requestFilePath);
    if (previous && `+${previous.parsedPhoneNumber}` === e164) {
        console.log(chalk.magenta("\nPrevious request was found for this mobile number.\n"));
        const reuse = await inquirer.prompt({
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
        const device = readJson(authKeyFilePath)?.device ?? createDevice();
        try {
            console.log(chalk.yellow(`Sending OTP to ${chalk.green(e164)}.`));
            response = { ...(await login(e164, { device })), device };
        }
        catch (error) {
            fail(errorMessage(error, "An error occurred while sending OTP."));
        }
    }
    switch (response.status) {
        case LoginStatus.TOKEN_SENT:
        case LoginStatus.TOKEN_PENDING:
            break;
        case LoginStatus.ATTESTATION_REQUIRED:
            console.log(chalk.red("Truecaller requires Play Integrity attestation before sending the OTP."));
            console.log(chalk.yellow("Import an InstallationId from the Truecaller app instead: truecallerjs login -i"));
            if (response.requestId) {
                console.log(chalk.gray(`requestId: ${response.requestId}`));
            }
            return;
        case LoginStatus.REQUEST_ID_LIMIT_REACHED:
        case LoginStatus.PHONE_NUMBER_LIMIT_REACHED:
        case LoginStatus.PHONE_NUMBER_BLOCKED_REUSE:
        case LoginStatus.VERIFICATION_FAILED_THROTTLED:
            fs.rmSync(requestFilePath, { force: true });
            fail("You have exceeded the limit of verification attempts.\nPlease try again after some time.");
            break;
        case LoginStatus.PHONE_NUMBER_BLOCKED:
        case LoginStatus.NUMBER_BLOCKED:
            fail("This phone number is blocked by Truecaller.");
            break;
        case LoginStatus.ALREADY_VERIFIED:
        case LoginStatus.ALREADY_VERIFIED_SAME_PHONE_NUMBER:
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
        console.log(chalk.green("OTP sent successfully."));
    }
    const token = await inquirer.prompt({
        type: "input",
        name: "otp",
        message: "Enter Received OTP:",
        validate: async (input) => /^\d{6}$/.test(String(input).trim()) || "Enter a valid 6-digit OTP.",
    });
    let verified;
    try {
        verified = await verifyOtp(e164, response, String(token.otp).trim());
    }
    catch (error) {
        fail(errorMessage(error, "An error occurred while verifying the OTP."));
    }
    if ((verified.status === LoginStatus.VERIFIED ||
        verified.status === LoginStatus.SUCCESS_NOT_STORED ||
        verified.status === LoginStatus.ALREADY_VERIFIED) &&
        !verified.suspended &&
        verified.installationId) {
        saveLogin({ ...verified, domain: verified.domain ?? response.domain }, response.device, pn.regionCode);
        fs.rmSync(requestFilePath, { force: true });
        return;
    }
    if (verified.suspended) {
        fail("Oops... Your account is suspended by Truecaller.");
    }
    switch (verified.status) {
        case LoginStatus.TOKEN_INVALID:
            fail(`! Invalid OTP. Enter the 6-digit OTP received on ${e164}.`);
            break;
        case LoginStatus.TOKEN_RETRY_LIMIT_REACHED:
            fs.rmSync(requestFilePath, { force: true });
            fail(`Retries limit exceeded for ${e164}. Request a new OTP later.`);
            break;
        case LoginStatus.TOKEN_TIMED_OUT:
            fs.rmSync(requestFilePath, { force: true });
            fail("The OTP has expired. Run truecallerjs login again.");
            break;
        case LoginStatus.VERIFICATION_FAILED:
        case LoginStatus.VERIFICATION_FAILED_THROTTLED:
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
        device: device ?? existing.device ?? createDevice(),
    });
    console.log(chalk.yellow.bold("Your installationId: ") + chalk.green(installationId));
    console.log(chalk.green("Logged in successfully."));
}
// ----------------------------------------------------------------- output --
function printJson(value, raw, color) {
    const text = raw ? JSON.stringify(value) : JSON.stringify(value, null, 2);
    if (!color) {
        console.log(text);
        return;
    }
    console.log(colorizeJson(JSON.stringify(value), {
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
    const args = yargs(hideBin(process.argv))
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
            result = await search({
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
                : `${chalk.blue.bold("Name")}  :  ${chalk.green(result.getName())}`);
        }
        else if (args.e && !args.n) {
            console.log(args.r
                ? result.getEmailId()
                : `${chalk.blue.bold("Email")}  :  ${chalk.green(result.getEmailId())}`);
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
            const result = await bulkSearch({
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
            console.log(chalk.blue.bold("Your InstallationId") +
                " : " +
                chalk.green(auth.installationId));
        }
        return;
    }
    console.log(`Usage:
${chalk.green("truecallerjs")} login (Login to truecaller).
${chalk.green("truecallerjs")} login -i (Import InstallationId).
${chalk.green("truecallerjs")} -s [number] (command to search a number).

Run ${chalk.green("truecallerjs --help")} for all options.

  Repository => https://github.com/sumithemmadi/truecallerjs
  `);
};
runCLI().catch((error) => {
    fail(errorMessage(error, "An unexpected error occurred."));
});
