// Live tests against the real Truecaller API. They run only with
//   TRUECALLER_LIVE=1 TRUECALLER_INSTALLATION_ID=... npm run test:live
// and optionally TRUECALLER_TEST_NUMBER (default +14155552671) and
// TRUECALLER_COUNTRY (default US).
import { test } from "node:test";
import assert from "node:assert/strict";
import { search } from "../dist/index.js";

const installationId = process.env.TRUECALLER_INSTALLATION_ID;
const enabled = process.env.TRUECALLER_LIVE === "1" && Boolean(installationId);

test(
  "live search",
  { skip: !enabled && "set TRUECALLER_LIVE=1 and TRUECALLER_INSTALLATION_ID" },
  async () => {
    const result = await search({
      number: process.env.TRUECALLER_TEST_NUMBER ?? "+14155552671",
      countryCode: process.env.TRUECALLER_COUNTRY ?? "US",
      installationId,
      retry: 2,
    });
    assert.ok(Array.isArray(result.json().data));
  },
);
