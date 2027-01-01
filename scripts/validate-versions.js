#!/usr/bin/env node

"use strict";

const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");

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

function releaseVersion() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("tag", "--list")) {
    return git("describe", "--tags", "--abbrev=0");
  }

  // Forks can retain the release history without importing its tags.
  const prefix = "chore(release): bump plugin manifests to ";
  const subject = git("log", "-1", "--format=%s", "--grep=^" + prefix);
  const version = subject.slice(prefix.length);
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error("No release tag or manifest release commit found");
  }
  return version;
}

const expectedVersion = releaseVersion();

for (const manifestPath of manifestPaths) {
  const version = readManifestVersion(manifestPath);
  if (version !== expectedVersion) {
    throw new Error(
      `${manifestPath} has version ${version ?? "<missing>"}; expected ${expectedVersion}`,
    );
  }
}

console.log(`All plugin manifests use version ${expectedVersion}.`);
