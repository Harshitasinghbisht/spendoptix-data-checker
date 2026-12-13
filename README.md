# SpendOptix Data Quality Checker

A small Node.js tool that checks inventory data for missing values, unverified information, unclear language labels, and possible duplicate records.

## Features

- Reads inventory data from a CSV file.
- Identifies missing reach and CPM values.
- Flags reach and CPM values marked as needing verification.
- Identifies unclear language labels such as "Multilingual".
- Checks possible duplicates using the duplicate check key.
- Generates a JSON data quality report.
- Exports flagged inventory records into a separate CSV file.
- Handles missing files and invalid CSV formatting.

## Tech Stack

- JavaScript (Node.js)
- csv-parse

## Project Structure

```text
spendoptix-data-checker/
│
├── inventory-checker.js
├── cleaned_inventory.csv
├── data-quality-report.json
├── flagged-inventory.csv
├── package.json
├── package-lock.json
└── README.md
```

## How to Run

**1. Install dependencies**

```bash
npm install
```

**2. Run the checker**

```bash
node inventory-checker.js
```

The tool reads `cleaned_inventory.csv` from the project folder.

## Generated Reports

**data-quality-report.json**

Contains the total number of records, missing values, unverified fields, unclear languages, possible duplicates, and details of flagged records.

**flagged-inventory.csv**

Contains inventory records that need further review, along with the issues identified for each record.

## Important Notes and Limitations

- The tool checks the information and verification statuses already present in the input CSV. It does not independently verify publisher reach, CPM, or seller authorization.
- Duplicate detection depends on the supplied duplicate check key and identifies exact key matches. It does not confirm whether two differently named entries represent the same underlying publisher or app.
- Missing values and unverified values are treated as separate issues.
- A flagged record requires review; it does not automatically mean the inventory is invalid.

## Purpose

The tool was built as a supporting data-quality check for the SpendOptix inventory review assignment. It helps identify information that needs attention before inventory is presented to media planners.