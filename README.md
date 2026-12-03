# DataCheck – Data Validation System

A static web app that checks CSV and Excel files for data-quality problems. Everything runs in the browser; no files are uploaded to a server.

## Features
Dashboard, CSV/XLSX upload (drag and drop), worksheet selection, data preview, and these checks: missing values, duplicate rows, duplicate values in chosen columns, invalid emails, invalid phone numbers, invalid dates, empty columns and inconsistent formats. Results can be searched, filtered and exported as CSV or Excel. Day and Dark themes.

## Run it
Open `index.html` in a browser, or publish it with GitHub Pages (see `GITHUB_DEPLOYMENT_GUIDE.md`). An internet connection is needed once per page load for the SheetJS library (cdnjs). CSV files work without it, but Excel import and Excel export need it.

## Structure
`index.html` · `css/` (style, dashboard, responsive) · `js/` (theme, validation, upload, reports, dashboard, app) · `assets/icons/` · `docs/USER_GUIDE.md`

## How checks work
- **Email / phone / date columns** are detected from the header name (e.g. "email", "phone", "date", "DOB") or, for emails and dates, from the contents.
- **Phone**: 7–15 digits; only digits, spaces, `+ ( ) - .` allowed.
- **Date**: YYYY-MM-DD, DD/MM/YYYY or MM/DD/YYYY (also `-` and `.` separators, 2- or 4-digit years). A day/month pair is accepted if it is valid in either order, so impossible dates like 2024-02-30 are flagged.
- **Duplicate rows** compare every column, ignoring case and surrounding spaces. Rows with different IDs are therefore not duplicates.
- **Inconsistent formats** need at least 5 values; a value is flagged when the column's dominant pattern covers 70%+ of values and this value differs.
- Exported values beginning with `= + - @` get a leading `'` so spreadsheets do not run them as formulas.

## Limitations
Files up to 25 MB; very large files may be slow because everything is processed in the browser. History lasts for the browser tab session only. Excel dates are read as the text Excel displays.

MIT licensed.
