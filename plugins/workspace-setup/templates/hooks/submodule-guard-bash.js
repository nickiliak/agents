#!/usr/bin/env node
// PreToolUse hook for Bash tool — warns when command references work-code/
const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString());
    const command = input.tool_input?.command || "";

    // Check for common patterns that write to work-code/
    const writePatterns = [
      /\bwork-code\//,
      /\bwork-code\\/,
      /cd\s+["']?work-code/,
      />\s*["']?work-code/,
      /cp\b.*\bwork-code\//,
      /mv\b.*\bwork-code\//,
      /rm\b.*\bwork-code\//,
      /echo\b.*>\s*.*work-code\//,
    ];

    // Read-only commands targeting work-code/ are fine
    const readOnlyPatterns = [
      /^(cat|head|tail|less|more|wc|file|stat)\b/,
      /^git\s+(log|show|diff|status|blame)\b/,
      /^(ls|dir|find|grep|rg|ag)\b/,
    ];

    const isReadOnly = readOnlyPatterns.some((p) => p.test(command.trim()));
    const targetsWorkCode = writePatterns.some((p) => p.test(command));

    if (targetsWorkCode && !isReadOnly) {
      process.stdout.write(JSON.stringify({
        decision: "ask",
        message:
          "WARNING: This bash command references work-code/ (the submodule). " +
          "If this modifies the target repo, consider writing patches to " +
          "wrapper/outputs/patches/ instead. Proceed anyway?"
      }));
    } else {
      process.stdout.write(JSON.stringify({ decision: "approve" }));
    }
  } catch {
    process.stdout.write(JSON.stringify({ decision: "approve" }));
  }
});
