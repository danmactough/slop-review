import test from "node:test";
import assert from "node:assert/strict";
import { composeReviewPrompt } from "../src/prompt.js";

const files = [{ id: "a", path: "example.md", commitComparisons: { abcdef123456789: { displayPath: "example.md" } } }];

test("includes a line-range suggestion and its reviewed source for the selected commit", () => {
  const prompt = composeReviewPrompt(files, {
    overallComment: "",
    comments: [{ fileId: "a", scope: "commit", commitSha: "abcdef123456789", side: "modified", startLine: 2, endLine: 4, body: "Please change this.\n\n````suggestion\nnew\n```\n````", suggestionOriginal: "old\n```" }],
  });
  assert.match(prompt, /\[commit abcdef123456\] example\.md:2-4 \(new\)/);
  assert.ok(prompt.includes("   ````suggestion\n   new\n   ```\n   ````"));
  assert.ok(prompt.includes("   ````\n   old\n   ```\n   ````"));
  assert.match(prompt, /reconcile it with the current file/);
});
