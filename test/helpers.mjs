// Shared test helpers: a tiny protobuf encoder and a fetch mock.

const encoder = new TextEncoder();

export function concat(...parts) {
  let length = 0;
  for (const part of parts) length += part.length;
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function varint(value) {
  let n = BigInt(value);
  const bytes = [];
  for (;;) {
    const byte = Number(n & 0x7fn);
    n >>= 7n;
    if (n) {
      bytes.push(byte | 0x80);
    } else {
      bytes.push(byte);
      return Uint8Array.from(bytes);
    }
  }
}

const tag = (field, wire) => varint((field << 3) | wire);
export const int = (field, value) => concat(tag(field, 0), varint(value));
export const msg = (field, bytes) =>
  concat(tag(field, 2), varint(bytes.length), bytes);
export const str = (field, value) => msg(field, encoder.encode(value));
export const packed = (field, values) =>
  msg(field, concat(...values.map((v) => varint(v))));
export function float(field, value) {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setFloat32(0, value, true);
  return concat(tag(field, 5), bytes);
}

/** A realistic single-search response (SearchResult -> contacts[]). */
export function sampleSearchResponse() {
  const phoneId = concat(str(1, "id1"), int(2, 60), int(3, 2), str(4, "US"));
  const openPhone = concat(
    msg(1, phoneId),
    str(2, "Carrier"),
    str(4, "+14155550123"),
    int(6, 1),
    int(7, 2),
  );
  const address = concat(str(5, "San Francisco"), str(6, "US"));
  const email = concat(str(1, "john@example.com"), int(2, 1));
  const spamInfo = concat(
    int(1, 75),
    int(2, 2),
    msg(3, concat(int(1, 10), int(2, 3))),
    packed(4, [2, 9]),
    int(5, 4),
  );
  const contact = concat(
    str(1, "contact-1"),
    str(2, "John Doe"),
    int(6, 1),
    float(10, 0.9),
    msg(13, msg(1, openPhone)),
    msg(14, address),
    msg(15, email),
    packed(16, [2, 3]),
    str(17, "tag"),
    msg(19, spamInfo),
    int(25, 1),
    msg(27, concat(float(1, 1.5), int(3, 1))),
    int(29, 1),
    int(32, 2),
    msg(33, concat(str(1, "Acme"), str(2, "CEO"), int(3, 1))),
  );
  return msg(1, msg(1, contact));
}

/** A bulk response (map<string, contact>). */
export function sampleBulkResponse() {
  const entry = (key, name) =>
    msg(1, concat(str(1, key), msg(2, str(2, name))));
  return msg(
    2,
    concat(entry("+14155550123", "John"), entry("+919912345678", "Asha")),
  );
}

/**
 * Replace globalThis.fetch with a queue of canned responses. Returns the
 * recorded calls and a restore() function.
 */
export function mockFetch(responses) {
  const original = globalThis.fetch;
  const calls = [];
  const queue = [...responses];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    let body;
    if (typeof init.body === "string") {
      body = JSON.parse(init.body);
    }
    calls.push({ url, init, body, headers: init.headers ?? {} });
    const next = queue.shift();
    if (!next) {
      throw new Error(`Unexpected fetch to ${url}`);
    }
    return typeof next === "function" ? next(url, init) : next;
  };
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

export function protobufResponse(bytes, init = {}) {
  return new Response(bytes, {
    status: 200,
    headers: { "content-type": "application/x-protobuf" },
    ...init,
  });
}

export function jsonResponse(value, init = {}) {
  return new Response(JSON.stringify(value), {
    status: 200,
    headers: { "content-type": "application/json" },
    ...init,
  });
}
