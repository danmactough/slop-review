
function formatScopeLabel(scope) {
  switch (scope) {
    case "git-diff": return "git diff";
    case "last-commit": return "last commit";
    case "commit": return "commit";
    default: return "all files";
  }
}

function getCommentFilePath(file, comment) {
  if (file == null) return "(unknown file)";
  const comparison = comment.scope === "git-diff"
    ? file.gitDiff
    : comment.scope === "last-commit"
      ? file.lastCommit
      : comment.scope === "commit" && comment.commitSha
        ? file.commitComparisons[comment.commitSha]
        : null;
  return comparison?.displayPath ?? file.path;
}

function formatLocation(comment, file) {
  const filePath = getCommentFilePath(file, comment);
  const scopePrefix = comment.scope === "commit" && comment.commitSha
    ? `[commit ${comment.commitSha.slice(0, 12)}] `
    : `[${formatScopeLabel(comment.scope)}] `;

  if (comment.side === "file" || comment.startLine == null) {
    return `${scopePrefix}${filePath}`;
  }

  const range = comment.endLine != null && comment.endLine !== comment.startLine
    ? `${comment.startLine}-${comment.endLine}`
    : `${comment.startLine}`;

  if (comment.scope === "all-files") {
    return `${scopePrefix}${filePath}:${range}`;
  }

  const suffix = comment.side === "original" ? " (old)" : " (new)";
  return `${scopePrefix}${filePath}:${range}${suffix}`;
}

export function composeReviewPrompt(files, payload) {
  const fileMap = new Map(files.map((file) => [file.id, file]));
  const lines = [];

  lines.push("Please address the following feedback");
  lines.push("");

  const overallComment = payload.overallComment.trim();
  if (overallComment.length > 0) {
    lines.push(overallComment);
    lines.push("");
  }

  payload.comments.forEach((comment, index) => {
    const file = fileMap.get(comment.fileId);
    lines.push(`${index + 1}. ${formatLocation(comment, file)}`);
    lines.push(`   ${comment.body.trim().replace(/\n/g, "\n   ")}`);
    lines.push("");
    if (typeof comment.suggestionOriginal === "string") {
      const original = comment.suggestionOriginal;
      const fence = "`".repeat(Math.max(3, ...Array.from(original.matchAll(/`+/g), (match) => match[0].length + 1)));
      lines.push("   The suggestion replaces the following reviewed lines; reconcile it with the current file if those lines have changed:");
      lines.push(`   ${fence}`);
      lines.push(...original.split("\n").map((line) => `   ${line}`));
      lines.push(`   ${fence}`);
      lines.push("");
    }
  });

  return lines.join("\n").trim();
}
