/**
 * OpenNorthCastle newsletter signups — Google Apps Script web app.
 *
 * Receives one signup at a time from /admin/api/municipal/subscribe and
 * appends it to the "Signups" tab of the signup sheet. Runs AS the sheet
 * owner, so no Google Cloud service account is needed. Duplicate emails are
 * ignored (the response says so, and the site shows the same thank-you).
 *
 * SETUP (one time):
 *   1. Open the sheet "OpenNorthCastle — Newsletter signups" ->
 *      Extensions -> Apps Script.
 *   2. Paste this file's contents over the default Code.gs.
 *   3. Set SECRET below to a long random string (keep a copy).
 *   4. Deploy -> New deployment -> type "Web app":
 *        - Execute as: Me
 *        - Who has access: Anyone
 *      Deploy, authorize, and copy the Web app URL (ends in /exec).
 *   5. In the `opennorthcastle` Vercel project add env vars (Production +
 *      Preview), then redeploy:
 *        SUBSCRIBE_SHEET_URL    = <the /exec URL>
 *        SUBSCRIBE_SHEET_SECRET = <the same SECRET string>
 *
 * Columns: Signed up (ET) | Email | Source page | Status
 */

var SECRET = 'CHANGE_ME_to_a_long_random_string';
var SHEET_ID = '1EcY7oer44_U1-Txut_08d5_jyR1I5nu4rEYwcdTjt6E';
var TAB = 'Signups';

function _json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.secret !== SECRET) return _json({ error: 'unauthorized' });

    var email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return _json({ error: 'invalid email' });
    }
    var source = String(body.source || '').slice(0, 200);

    lock.waitLock(10000);
    var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
    var last = sheet.getLastRow();
    if (last > 1) {
      var emails = sheet.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).trim().toLowerCase() === email) {
          return _json({ ok: true, duplicate: true });
        }
      }
    }

    var stamp = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd HH:mm');
    // Leading apostrophe keeps Sheets from treating input as a formula.
    sheet.appendRow([stamp, "'" + email, "'" + source, 'new']);
    return _json({ ok: true, duplicate: false });
  } catch (err) {
    return _json({ error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
