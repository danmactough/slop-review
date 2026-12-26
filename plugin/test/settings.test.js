import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const configDir = mkdtempSync(join(tmpdir(), "slop-review-settings-"));
process.env.XDG_CONFIG_HOME = configDir;
const { readSettings, writeSettings } = await import("../src/settings.js");

test("theme settings persist and invalid or corrupt settings fall back to system", () => {
  try {
    assert.deepEqual(readSettings(), { theme: "system" });
    writeSettings({ theme: "dark" });
    assert.deepEqual(readSettings(), { theme: "dark" });
    writeSettings({ theme: "invalid" });
    assert.deepEqual(readSettings(), { theme: "dark" });
    const path = join(configDir, "slop-review", "settings.json");
    assert.equal(JSON.parse(readFileSync(path, "utf8")).theme, "dark");
    writeFileSync(path, "not json");
    assert.deepEqual(readSettings(), { theme: "system" });
    writeFileSync(path, '{"theme":"invalid"}');
    assert.deepEqual(readSettings(), { theme: "system" });
  } finally {
    rmSync(configDir, { recursive: true, force: true });
  }
});
