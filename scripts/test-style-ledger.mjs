import assert from "node:assert/strict";
import {
  styleFingerprint,
  getRecentApprovedFingerprints,
  assertNoRecentStyleRepeats
} from "./style-ledger.mjs";

assert.equal(
  styleFingerprint({b:2,a:1}),
  styleFingerprint({a:1,b:2}),
  "Object key order must not change a fingerprint"
);
const ledger = {
  recent: [
    {project:"approved-1",humanQaStatus:"human-approved",fingerprints:{
      palettes:["p1"],layouts:["l1"],cameraStyles:["c1"],transitions:["t1"]
    }},
    {project:"unapproved",humanQaStatus:"pending-human-qa",fingerprints:{
      palettes:["p2"],layouts:["l2"],cameraStyles:["c2"],transitions:["t2"]
    }}
  ]
};
const recent = getRecentApprovedFingerprints(ledger);
assert(recent.palettes.has("p1"));
assert(!recent.palettes.has("p2"), "Unapproved projects must not reserve style fingerprints");
assert.throws(() => assertNoRecentStyleRepeats({palettes:["p1"]},recent), /repeated in palettes/);
assert.doesNotThrow(() => assertNoRecentStyleRepeats({palettes:["p2"]},recent));
console.log("Style ledger unit tests passed.");
