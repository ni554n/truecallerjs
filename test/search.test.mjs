import { test } from "node:test";
import assert from "node:assert/strict";
import {
  search,
  bulkSearch,
  Format,
  TruecallerApiError,
} from "../dist/index.js";
import {
  mockFetch,
  protobufResponse,
  jsonResponse,
  sampleSearchResponse,
  sampleBulkResponse,
} from "./helpers.mjs";

test("search sends the app's request and returns a Format", async (t) => {
  const fetchMock = mockFetch([protobufResponse(sampleSearchResponse())]);
  t.after(fetchMock.restore);

  const result = await search({
    number: "9912345678",
    countryCode: "in",
    installationId: "abc",
  });

  const [call] = fetchMock.calls;
  assert.equal(
    call.url.origin + call.url.pathname,
    "https://search5.truecaller.com/v2/search",
  );
  assert.equal(call.url.searchParams.get("q"), "+919912345678");
  assert.equal(call.url.searchParams.get("countryCode"), "IN");
  assert.equal(call.url.searchParams.get("type"), "2");
  assert.equal(call.url.searchParams.get("encoding"), "json");
  assert.equal(call.headers.Authorization, "Bearer abc");
  assert.equal(call.headers.Accept, "application/x-protobuf");

  assert.ok(result instanceof Format);
  assert.equal(result.getName(), "John Doe");
  assert.equal(result.getEmailId(), "john@example.com");
  assert.equal(result.getCountryDetails().name, "United States");
});

test("search fails before any request when there is no credential", async (t) => {
  const fetchMock = mockFetch([]);
  t.after(fetchMock.restore);
  await assert.rejects(
    search({ number: "+14155550123", countryCode: "US", installationId: "" }),
    TypeError,
  );
  assert.equal(fetchMock.calls.length, 0);
});

test("search retries after HTTP 429 when asked to", async (t) => {
  const limited = () =>
    jsonResponse(
      { message: "slow down" },
      { status: 429, headers: { "retry-after": "0" } },
    );
  const fetchMock = mockFetch([
    limited,
    () => protobufResponse(sampleSearchResponse()),
  ]);
  t.after(fetchMock.restore);

  const result = await search({
    number: "+14155550123",
    countryCode: "US",
    installationId: "abc",
    retry: 1,
  });
  assert.equal(fetchMock.calls.length, 2);
  assert.equal(result.getName(), "John Doe");
});

test("search surfaces HTTP 429 with retry metadata when out of retries", async (t) => {
  const fetchMock = mockFetch([
    jsonResponse(
      { message: "slow down", nextCallDuration: 30 },
      { status: 429, headers: { "retry-after": "7" } },
    ),
  ]);
  t.after(fetchMock.restore);

  await assert.rejects(
    search({
      number: "+14155550123",
      countryCode: "US",
      installationId: "abc",
    }),
    (error) =>
      error instanceof TruecallerApiError &&
      error.status === 429 &&
      error.retryAfter === 7 &&
      error.nextCallDuration === 30,
  );
});

test("bulkSearch accepts an options object", async (t) => {
  const fetchMock = mockFetch([protobufResponse(sampleBulkResponse())]);
  t.after(fetchMock.restore);

  const result = await bulkSearch({
    numbers: ["+14155550123", " 9912345678 ", ""],
    countryCode: "IN",
    installationId: "abc",
    domain: "eu",
  });

  const [call] = fetchMock.calls;
  assert.equal(
    call.url.origin + call.url.pathname,
    "https://search5-eu.truecaller.com/v2/bulk",
  );
  assert.equal(call.url.searchParams.get("q"), "+14155550123,+919912345678");
  assert.equal(call.url.searchParams.get("type"), "14");
  assert.deepEqual(
    result.data.map((c) => c.name),
    ["John", "Asha"],
  );
});

test("bulkSearch still accepts the positional form", async (t) => {
  const fetchMock = mockFetch([protobufResponse(sampleBulkResponse())]);
  t.after(fetchMock.restore);
  const result = await bulkSearch("+14155550123,+919912345678", "IN", "abc");
  assert.equal(result.data.length, 2);
  assert.equal(fetchMock.calls[0].url.hostname, "search5.truecaller.com");
});

test("bulkSearch rejects an empty number list", async () => {
  await assert.rejects(
    bulkSearch({ numbers: " , ", countryCode: "IN", installationId: "abc" }),
    TypeError,
  );
});

test("getCountryDetails falls back instead of returning undefined", () => {
  const unknown = new Format({
    data: [{ addresses: [{ countryCode: "ZZ" }] }],
  });
  assert.equal(unknown.getCountryDetails().name, "unknown");
  const empty = new Format({ data: [] });
  assert.equal(empty.getCountryDetails().name, "unknown");
  assert.equal(empty.getName(), "unknown name");
  const lower = new Format({ data: [{ addresses: [{ countryCode: "in" }] }] });
  assert.equal(lower.getCountryDetails().name, "India");
});

test("formatters produce XML, YAML and text", () => {
  const format = new Format({ data: [{ name: "A & B", tags: ["x"] }] });
  assert.match(format.xml(), /<name>A &amp; B<\/name>/);
  assert.match(format.yaml(), /name: "?A & B"?/);
  assert.match(format.text(), /A & B/);
});
