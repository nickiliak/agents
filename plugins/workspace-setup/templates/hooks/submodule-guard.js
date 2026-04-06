#!/usr/bin/env node
// PreToolUse hook for Write|Edit tools — warns when targeting work-code/
const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString());
    const filePath = input.tool_input?.file_path || "";
    const normalized = filePath.replace(/\\/g, "/");

    if (normalized.includes("work-code/") || normalized.includes("work-code\\")) {
      process.stdout.write(JSON.stringify({
        decision: "ask",
        message:
          "WARNING: This operation targets work-code/ (the submodule). " +
          "Modifications to the target repo should typically be written as patches " +
          "in wrapper/outputs/patches/. Proceed anyway?"
      }));
    } else {
      process.stdout.write(JSON.stringify({ decision: "approve" }));
    }
  } catch {
    // On parse error, allow the operation
    process.stdout.write(JSON.stringify({ decision: "approve" }));
  }
});
