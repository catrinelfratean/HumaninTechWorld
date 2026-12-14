// Human in a Techworld · AI Career Check-up
// Saves each email from the check-up as a new row in this Google Sheet.
//
// Setup (about 5 minutes):
// 1. Create a new Google Sheet in your Drive, e.g. "AI Career Check-up leads".
// 2. In the sheet: Extensions > Apps Script. Delete what's there and paste this whole file. Save.
// 3. Click Deploy > New deployment > type "Web app".
//    Execute as: Me.  Who has access: Anyone.  Click Deploy and approve the permissions.
// 4. Copy the Web app URL (ends in /exec) and paste it into SHEET_WEBHOOK at the top of the
//    check-up's script in index.html.

const HEADERS = ["Time", "Event", "Email", "Wants updates", "Role", "Industry", "Seniority",
                 "Goal", "Worry", "Exposure", "Readiness", "Unlock method"];

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const d = JSON.parse(e.postData.contents);
  const clean = v => String(v == null ? "" : v).slice(0, 300).replace(/^[=+\-@]/, "'$&");
  sheet.appendRow([
    new Date(), clean(d.event), clean(d.email), d.updates_optin ? "Yes" : "No",
    clean(d.role), clean(d.industry), clean(d.seniority), clean(d.goal), clean(d.worry),
    clean(d.exposure), clean(d.readiness), clean(d.unlock_method)
  ]);
  return ContentService.createTextOutput("ok");
}
