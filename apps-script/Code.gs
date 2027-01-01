// Sahi AI Tools — Click counter
// Ye script private Sheet "Sahi AI Tools — Clicks (Private)" ke sath lagana hai.
// Deploy steps GUIDE.md mein hain. Sirf tool ka naam, reel number, count aur
// aakhri click ka time save hota hai — user ka koi personal data nahi.
function doPost(e) {
  var data = {};
  try { data = JSON.parse(e.postData.contents || '{}'); } catch (err) {}
  var tool = String(data.tool || '').slice(0, 120);
  var reel = String(data.reel || '').slice(0, 10);
  if (!tool) return ContentService.createTextOutput('no tool');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var values = sheet.getDataRange().getValues();
    var now = new Date();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === tool && String(values[i][1]) === reel) {
        sheet.getRange(i + 1, 3).setValue(Number(values[i][2] || 0) + 1);
        sheet.getRange(i + 1, 4).setValue(now);
        return ContentService.createTextOutput('ok');
      }
    }
    sheet.appendRow([tool, reel, 1, now]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
