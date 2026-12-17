import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeSearchResponse } from "../dist/protobuf.js";
import { sampleSearchResponse, sampleBulkResponse } from "./helpers.mjs";

test("decodes a single search result with every enriched field", () => {
  const [contact] = decodeSearchResponse(sampleSearchResponse());
  assert.equal(contact.id, "contact-1");
  assert.equal(contact.name, "John Doe");
  assert.equal(contact.gender, "MALE");
  assert.deepEqual(contact.badges, ["verified", "premium"]);
  assert.deepEqual(contact.tags, ["tag"]);
  assert.equal(contact.isFraud, true);
  assert.equal(contact.nameSource, 1);
  assert.equal(contact.verifiedNameSource, "LINKEDIN");
  assert.deepEqual(contact.employment, {
    companyName: "Acme",
    jobTitle: "CEO",
    source: "LINKEDIN",
  });
  assert.deepEqual(contact.senderId, { spamScore: 1.5, isNewSender: true });
  assert.deepEqual(contact.spamInfo, {
    spamScore: 75,
    spamType: "SPAMMER",
    numReports: 10,
    numReports60Days: 3,
    spamCategories: [2, 9],
    spamVersion: 4,
  });
});

test("decodes phones, addresses and internet addresses", () => {
  const [contact] = decodeSearchResponse(sampleSearchResponse());
  assert.deepEqual(contact.phones, [
    {
      type: "openPhone",
      id: "id1",
      countryCode: "US",
      spamScore: "60",
      spamType: "SPAMMER",
      carrier: "Carrier",
      e164Format: "+14155550123",
      dialingCode: "1",
      numberType: "MOBILE",
    },
  ]);
  assert.equal(contact.addresses[0].city, "San Francisco");
  assert.equal(contact.addresses[0].countryCode, "US");
  assert.equal(contact.internetAddresses[0].id, "john@example.com");
  assert.equal(contact.internetAddresses[0].service, "email");
});

test("decodes bulk results and keeps the map key", () => {
  const contacts = decodeSearchResponse(sampleBulkResponse());
  assert.deepEqual(
    contacts.map((c) => [c.key, c.name]),
    [
      ["+14155550123", "John"],
      ["+919912345678", "Asha"],
    ],
  );
});

test("an empty body decodes to no contacts", () => {
  assert.deepEqual(decodeSearchResponse(new Uint8Array()), []);
});

test("truncated input fails loudly instead of returning garbage", () => {
  const bytes = sampleSearchResponse();
  assert.throws(() =>
    decodeSearchResponse(bytes.subarray(0, bytes.length - 5)),
  );
});
