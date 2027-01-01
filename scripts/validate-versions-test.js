"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const test = require("node:test");

const manifestPaths = [
  "plugin.json",
  ".codex-plugin/plugin.json",
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
  ".agents/plugins/marketplace.json",
];

function readManifestVersion(manifestPath) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  return manifest.version ?? manifest.plugins?.[0]?.version;
}

test("all plugin manifests match the latest release", () => {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const expectedVersion = git("tag", "--list")
    ? git("describe", "--tags", "--abbrev=0")
    : git("log", "-1", "--format=%s", "--grep=^chore(release): bump plugin manifests to ")
        .split(" ").at(-1);
  assert.ok(expectedVersion, "missing release version");

  for (const manifestPath of manifestPaths) {
    assert.equal(
      readManifestVersion(manifestPath),
      expectedVersion,
      `${manifestPath} must use version ${expectedVersion}`,
    );
  }
});
