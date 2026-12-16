import crypto from "node:crypto";

export const STYLE_DIMENSIONS = Object.freeze(["palettes", "layouts", "cameraStyles", "transitions"]);

export function stableJson(value) {
  return JSON.stringify(value, (key, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(name => [name, item[name]]))
      : item
  );
}

export function styleFingerprint(value) {
  return crypto.createHash("sha256").update(stableJson(value)).digest("hex");
}

export function isHumanApproved(record) {
  return record?.humanQaStatus === "human-approved"
    || record?.approvedBy === "explicit-workflow-approval"
    || record?.source === "explicit --approve-style";
}

export function getRecentApprovedFingerprints(ledger) {
  const approved = (ledger?.recent || []).filter(isHumanApproved).slice(-3);
  return Object.fromEntries(STYLE_DIMENSIONS.map(dimension => [
    dimension,
    new Set(approved.flatMap(record => record.fingerprints?.[dimension] || []))
  ]));
}

export function assertNoRecentStyleRepeats(fingerprints, recent) {
  for (const dimension of STYLE_DIMENSIONS) {
    const collisions = (fingerprints?.[dimension] || []).filter(value => recent[dimension]?.has(value));
    if (collisions.length) {
      throw new Error("Recently human-approved style repeated in " + dimension + "; choose a different palette/layout/camera/transition before rendering.");
    }
  }
}
