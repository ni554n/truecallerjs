import { test } from "node:test";
import assert from "node:assert/strict";
import {
  login,
  verifyOtp,
  createDevice,
  getAccountPhoneNumbers,
  checkCredentials,
  LoginStatus,
} from "../dist/index.js";
import { mockFetch, jsonResponse } from "./helpers.mjs";

test("login sends the onboarding request to the regional host", async (t) => {
  const fetchMock = mockFetch([
    jsonResponse({
      status: LoginStatus.TOKEN_SENT,
      requestId: "req-1",
      domain: "eu",
    }),
  ]);
  t.after(fetchMock.restore);
  const device = createDevice({ manufacturer: "Google", model: "Pixel 8" });

  const result = await login("+4915112345678", { device });

  const [call] = fetchMock.calls;
  assert.equal(
    call.url.href,
    "https://account-eu.truecaller.com/v3/sendOnboardingOtp",
  );
  assert.equal(call.init.method, "POST");
  assert.equal(call.headers.clientSecret, "lvc22mp3l1sfv6ujg83rd17btt");
  assert.equal(call.body.countryCode, "DE");
  assert.equal(call.body.dialingCode, 49);
  assert.equal(call.body.region, "region-1");
  assert.deepEqual(
    {
      deviceId: call.body.installationDetails.device.deviceId,
      manufacturer: call.body.installationDetails.device.manufacturer,
      model: call.body.installationDetails.device.model,
    },
    device,
  );
  assert.deepEqual(call.body.installationDetails.app, {
    majorVersion: 26,
    minorVersion: 48,
    buildVersion: 7,
    store: "GOOGLE_PLAY",
    updatedStore: "GOOGLE_PLAY",
  });
  assert.equal(result.requestId, "req-1");
});

test("login honours Region C consent for US numbers", async (t) => {
  const fetchMock = mockFetch([
    jsonResponse({ status: 1 }),
    jsonResponse({ status: 1 }),
  ]);
  t.after(fetchMock.restore);
  await login("+14155550123");
  await login("+14155550123", { regionCConsent: true });
  assert.equal(fetchMock.calls[0].body.region, "region-2");
  assert.equal(fetchMock.calls[1].body.region, "region-c");
  assert.equal(fetchMock.calls[0].url.hostname, "account-noneu.truecaller.com");
});

test("login rejects an invalid number without a request", async (t) => {
  const fetchMock = mockFetch([]);
  t.after(fetchMock.restore);
  await assert.rejects(login("12345"), /Invalid phone number/);
  assert.equal(fetchMock.calls.length, 0);
});

test("verifyOtp posts to the domain returned by login", async (t) => {
  const fetchMock = mockFetch([
    jsonResponse({ status: LoginStatus.VERIFIED, installationId: "inst" }),
  ]);
  t.after(fetchMock.restore);
  const result = await verifyOtp(
    "+4915112345678",
    { requestId: "req-1", domain: "eu" },
    " 123456 ",
  );
  const [call] = fetchMock.calls;
  assert.equal(
    call.url.href,
    "https://account-eu.truecaller.com/v1/verifyOnboardingOtp",
  );
  assert.equal(call.body.requestId, "req-1");
  assert.equal(call.body.token, "123456");
  assert.equal(result.installationId, "inst");
});

test("verifyOtp validates its inputs before any request", async (t) => {
  const fetchMock = mockFetch([]);
  t.after(fetchMock.restore);
  await assert.rejects(verifyOtp("+4915112345678", {}, "123456"), /requestId/);
  await assert.rejects(
    verifyOtp("+4915112345678", { requestId: "r" }, "12ab56"),
    /OTP/,
  );
  assert.equal(fetchMock.calls.length, 0);
});

test("getAccountPhoneNumbers calls /v1/phoneNumbers with the bearer token", async (t) => {
  const fetchMock = mockFetch([
    jsonResponse({
      phones: [{ countryCode: "IN", phoneNumber: 919912345678, priority: 1 }],
    }),
  ]);
  t.after(fetchMock.restore);
  const result = await getAccountPhoneNumbers("inst");
  const [call] = fetchMock.calls;
  assert.equal(call.url.pathname, "/v1/phoneNumbers");
  assert.equal(call.headers.Authorization, "Bearer inst");
  assert.equal(result.phones[0].countryCode, "IN");
});

test("checkCredentials reuses a supplied device identity", async (t) => {
  const fetchMock = mockFetch([jsonResponse({ installationId: "inst" })]);
  t.after(fetchMock.restore);
  const device = createDevice();
  await checkCredentials("inst", { device });
  assert.deepEqual(fetchMock.calls[0].body.device, device);
});
