import { test } from "node:test";
import assert from "node:assert/strict";
import {
  APP_VERSION,
  USER_AGENT,
  accountBaseUrl,
  searchBaseUrl,
  generateDeviceId,
  getKnownDomainForCountry,
  getPrivacyRegion,
  requireCredential,
} from "../dist/network.js";
import { createDevice } from "../dist/device.js";

test("client identity matches the Android app", () => {
  assert.equal(APP_VERSION, "26.48.7");
  assert.equal(USER_AGENT, "Truecaller/26.48.7 (Android;10)");
});

test("EU/EEA countries, including Iceland, use the eu domain", () => {
  for (const country of ["DE", "FR", "GB", "NO", "CH", "IS", "is"]) {
    assert.equal(getKnownDomainForCountry(country), "eu", country);
  }
  for (const country of ["IN", "US", "BR", "ZA", undefined]) {
    assert.equal(getKnownDomainForCountry(country), "noneu", String(country));
  }
});

test("privacy regions follow the app's precedence", () => {
  assert.equal(getPrivacyRegion("DE"), "region-1");
  assert.equal(getPrivacyRegion("ZA"), "region-za");
  assert.equal(getPrivacyRegion("BR"), "region-br");
  assert.equal(getPrivacyRegion("IN"), "region-2");
  assert.equal(getPrivacyRegion("US"), "region-2");
  assert.equal(getPrivacyRegion("US", { regionCConsent: true }), "region-c");
  assert.equal(getPrivacyRegion("IN", { regionCConsent: true }), "region-2");
});

test("regional hosts", () => {
  assert.equal(accountBaseUrl("eu"), "https://account-eu.truecaller.com");
  assert.equal(accountBaseUrl(), "https://account-noneu.truecaller.com");
  assert.equal(searchBaseUrl("region-1"), "https://search5-eu.truecaller.com");
  assert.equal(searchBaseUrl(), "https://search5.truecaller.com");
});

test("device IDs are random 16-character hex strings", () => {
  const ids = new Set(Array.from({ length: 50 }, () => generateDeviceId()));
  assert.equal(ids.size, 50);
  for (const id of ids) assert.match(id, /^[0-9a-f]{16}$/);
});

test("createDevice returns a complete, reusable identity", () => {
  const device = createDevice();
  assert.match(device.deviceId, /^[0-9a-f]{16}$/);
  assert.ok(device.manufacturer && device.model);
  assert.equal(createDevice({ model: "Pixel 8" }).model, "Pixel 8");
});

test("requireCredential rejects empty credentials", () => {
  assert.equal(requireCredential(" abc "), "abc");
  for (const value of ["", "   ", undefined, null]) {
    assert.throws(() => requireCredential(value), TypeError);
  }
});
