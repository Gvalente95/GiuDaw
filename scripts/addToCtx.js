#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

// --- Argument Parsing ---
const [, , contextName, variableName, variableType, variableDefaultValue, isSavable] = process.argv;
const required = ["contextName", "variableName", "variableType", "variableDefaultValue", "isSavable"];
const args = { contextName, variableName, variableType, variableDefaultValue, isSavable };

const missing = required.filter((k) => !args[k]);
if (missing.length) {
  console.error(`Missing arguments: ${missing.join(", ")}`);
  console.error("Usage: node addContextVariable.js <contextName> <variableName> <variableType> <variableDefaultValue> <isSavable>");
  process.exit(1);
}

const CONTEXTS_DIR = path.join(__dirname, "src", "contexts");
const contextFile = fs.readdirSync(CONTEXTS_DIR).find((f) => f.toLowerCase() === `${contextName.toLowerCase()}.tsx`);
if (!contextFile) {
  console.error(`Context file not found: ${contextName}.tsx in src/contexts`);
  process.exit(1);
}
const contextPath = path.join(CONTEXTS_DIR, contextFile);
let code = fs.readFileSync(contextPath, "utf8");

// --- Comment-based insertion logic ---
const setterName = "set" + variableName.charAt(0).toUpperCase() + variableName.slice(1);
let abort = false;
let logMessages = [];

// Helper to insert before marker
function insertBeforeMarker(src, marker, insertText) {
  const lines = src.split("\n");
  const idx = lines.findIndex((line) => line.trim() === marker.trim());
  if (idx === -1) {
    logMessages.push(`Marker '${marker}' not found.`);
    abort = true;
    return src;
  }
  lines.splice(idx, 0, insertText);
  return lines.join("\n");
}

// DECLARE
const declareLine = `\tconst [${variableName}, ${setterName}] = useState<${variableType}>(${variableDefaultValue});`;
code = insertBeforeMarker(code, "// D-STATE", declareLine);

// FACTORY
const factoryLine = `\t${variableName}: ${variableDefaultValue},`;
code = insertBeforeMarker(code, "// F-STATE", factoryLine);

// RELOAD (if isSavable)
if (isSavable === "true") {
  const reloadLine = `\tsetIfDefined(context.${variableName}, ${setterName});`;
  code = insertBeforeMarker(code, "// RELOAD", reloadLine);
  console.warn("MUH=");
  const saveLine = `${variableName}`;
  code = insertBeforeMarker(code, "// SAVE", saveLine);

  // SAVE-TYPE
  const saveTypeLine = `\t${variableName}: ${variableType};`;
  code = insertBeforeMarker(code, "// FT-STATE", saveTypeLine);
}

// TYPE
const typeLine = `\t${variableName}: ${variableType};\n\t${setterName}: React.Dispatch<React.SetStateAction<${variableType}>>;`;
code = insertBeforeMarker(code, "// T-STATE", typeLine);

// VALUE
const valueLine = `\t${variableName},\n\t${setterName},`;
code = insertBeforeMarker(code, "// V-STATE", valueLine);

// Print all log messages
if (logMessages.length) {
  logMessages.forEach((msg) => console.error(msg));
}

// If any required marker is missing, abort and do not modify the file
if (abort) {
  console.error("Aborting: One or more required markers are missing. No changes were made.");
  process.exit(1);
}

// --- Write back ---
fs.writeFileSync(contextPath, code, "utf8");
console.log(`Variable ${variableName} added to ${contextFile} using comment-based insertion.`);
