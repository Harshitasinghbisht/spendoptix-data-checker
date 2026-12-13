import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

const filePath = path.join(
  import.meta.dirname,
  "cleaned_inventory.csv"
);

if (!fs.existsSync(filePath)) {
  console.error(
    "Error: cleaned_inventory.csv was not found."
  );
  console.error(
    "Please place the CSV file in the project folder."
  );
  process.exit(1);
}

const csvData = fs.readFileSync(filePath, "utf-8");

let records;

try {
  records = parse(csvData, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    from_line: 2
  });
} catch (error) {
  console.error("Error: Unable to read the CSV file.");
  console.error("Please check the CSV formatting.");
  process.exit(1);
}

console.log("Total inventory records:", records.length);
console.log("First inventory record:", records[0]);

const missingReach = records.filter(
  (record) => !record.reach_m
);

const missingCpm = records.filter(
  (record) => !record.floor_cpm_inr
);

console.log("\nMissing reach records:", missingReach.length);
console.log("Missing CPM records:", missingCpm.length);

const unverifiedReach = records.filter(
  (record) => record["Reach status"] === "Needs verification"
);

const unverifiedCpm = records.filter(
  (record) => record["CPM status"] === "Needs verification"
);

console.log("\nUnverified reach records:", unverifiedReach.length);
console.log("Unverified CPM records:", unverifiedCpm.length);

const unclearLanguages = records.filter((record) => {
  const language = record.language.toLowerCase();

  return (
    !language ||
    language.includes("multilingual") ||
    language.includes("various")
  );
});

console.log("\nUnclear language records:", unclearLanguages.length);

unclearLanguages.forEach((record) => {
  console.log(
    `- ${record.site_or_app}: ${record.language}`
  );
});

const inventoryCounts = new Map();

records.forEach((record) => {
  const key = record.duplicate_check_key;

  inventoryCounts.set(
    key,
    (inventoryCounts.get(key) || 0) + 1
  );
});

const possibleDuplicates = records.filter((record) => {
  return inventoryCounts.get(record.duplicate_check_key) > 1;
});

console.log("\nPossible duplicate records:", possibleDuplicates.length);

possibleDuplicates.forEach((record) => {
  console.log(`- ${record.site_or_app} (${record.environment}, ${record.media_type})`);
});

const flaggedRecords = records
  .map((record) => {
    const issues = [];

    if (!record.reach_m) {
      issues.push("Missing reach");
    }

    if (record["Reach status"] === "Needs verification") {
      issues.push("Reach needs verification");
    }

    if (!record.floor_cpm_inr) {
      issues.push("Missing CPM");
    }

    if (record["CPM status"] === "Needs verification") {
      issues.push("CPM needs verification");
    }

    if (
      !record.language ||
      record.language.toLowerCase().includes("multilingual") ||
      record.language.toLowerCase().includes("various")
    ) {
      issues.push("Language needs clarification");
    }

    return {
      publisher: record.site_or_app,
      row: record.row,
      issues,
    };
  })
  .filter((record) => record.issues.length > 0);

const report = {
  totalRecords: records.length,
  missingReach: missingReach.length,
  missingCpm: missingCpm.length,
  unverifiedReach: unverifiedReach.length,
  unverifiedCpm: unverifiedCpm.length,
  unclearLanguages: unclearLanguages.length,
  possibleDuplicates: possibleDuplicates.length,
  flaggedRecords,
};

console.log("\n========== DATA QUALITY REPORT ==========");
console.table({
  totalRecords: report.totalRecords,
  missingReach: report.missingReach,
  missingCpm: report.missingCpm,
  unverifiedReach: report.unverifiedReach,
  unverifiedCpm: report.unverifiedCpm,
  unclearLanguages: report.unclearLanguages,
  possibleDuplicates: report.possibleDuplicates,
});

const reportPath = path.join(
  import.meta.dirname,
  "data-quality-report.json"
);

fs.writeFileSync(
  reportPath,
  JSON.stringify(report, null, 2)
);

console.log("\nReport saved successfully!");
console.log("File:", reportPath);

const flaggedCsv = [
  "Publisher,Row,Issues",
  ...flaggedRecords.map((record) => {
    const issues = record.issues.join("; ");
    return `"${record.publisher}",${record.row},"${issues}"`;
  }),
].join("\n");

const flaggedCsvPath = path.join(
  import.meta.dirname,
  "flagged-inventory.csv"
);

fs.writeFileSync(flaggedCsvPath, flaggedCsv, "utf-8");

console.log("\nFlagged inventory CSV saved successfully!");
console.log("File:", flaggedCsvPath);