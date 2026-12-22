#!/usr/bin/env node
import { startStdioServer } from "../src/index.js";

const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  process.stdout.write("1.0.0\n");
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write(
    [
      "psikiyatri-rehberi-mcp v1.0.0",
      "Official Model Context Protocol (MCP) server for Psikiyatri Rehberi (https://psikiyatrirehberi.com.tr)",
      "Find psychologists and psychiatrists in Türkiye, book online therapy or in-person appointments, ICD-10 F codes and glossary.",
      "",
      "Usage:",
      "  npx -y psikiyatri-rehberi-mcp",
      ""
    ].join("\n")
  );
  process.exit(0);
}

startStdioServer();
