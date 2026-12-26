// Lets each email address take the German level test once, and sends the result to that address
// from the Google account that owns this script.
// Set-up: paste into a new project on script.google.com, run "setup" once, then
// Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
const SITE = 'https://abdullahomran27.github.io/german-level-test/';
const LEVELS = ['below A1', 'A1', 'A2', 'B1', 'B2', 'C1'];

// Run once from the editor: it asks for permission and sends one test email to you.
function setup() {
  send_(Session.getEffectiveUser().getEmail(), 'Test', [20, 18, 21], 'B1');
}

function doPost(e) {
  let why = 'bad';
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const email = String(d.email || '').trim().toLowerCase();
    // letters, spaces, hyphens and apostrophes only, so nobody can put a link or advert in the email
    const name = String(d.name || '').replace(/[^\p{L}\p{M} '’-]/gu, '').trim().slice(0, 40);
    const points = [d.g, d.r, d.h];
    if (email.length > 100 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/.test(email)) return reply_(why);
    if (!d.start && (!points.every(n => Number.isInteger(n) && n >= 0 && n <= 25) || !LEVELS.includes(d.level))) return reply_(why);
    lock.waitLock(10000);
    // only a short fingerprint is stored, never the address: 1 = test started, 2 = result sent
    const used = PropertiesService.getScriptProperties();
    const key = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, same_(email))).slice(0, 16);
    const state = used.getProperty(key);
    if (d.start) {
      if (state) return reply_('used');
      used.setProperty(key, '1');
      return reply_('');
    }
    if (state === '2') return reply_('used');
    if (MailApp.getRemainingDailyQuota() < 1) return reply_('limit');
    send_(email, name, points, d.level);
    used.setProperty(key, '2');
    return reply_('');
  } catch (err) {
    console.error(err);
    return reply_('error');
  } finally {
    lock.releaseLock();
  }
}

// a.b+x@gmail.com and ab@gmail.com are the same inbox
function same_(email) {
  const [box, host] = email.split('@');
  return /^(gmail|googlemail)\.com$/.test(host) ? box.split('+')[0].replace(/\./g, '') + '@gmail.com' : email;
}

function send_(to, name, p, level) {
  const total = p[0] + p[1] + p[2];
  MailApp.sendEmail({
    to: to,
    name: 'German level test',
    subject: 'Your German test result: ' + level + ' (' + total + '/75)',
    body: 'Hello' + (name ? ' ' + name : '') + ',\n\n' +
      'you finished the German level test.\n\n' +
      'Level: ' + level + '\nPoints: ' + total + ' of 75\n\n' +
      'Grammatik: ' + p[0] + '/25\nLesen: ' + p[1] + '/25\nHören: ' + p[2] + '/25\n\n' +
      'This is an estimate, not an official certificate.\n\n' +
      'Abdullah Omran\nWhatsApp: https://wa.me/201095702018\nTikTok: https://www.tiktok.com/@der.bavarian\n' + SITE + '\n\n' +
      'You did not take this test? Then someone typed your address by mistake, and you can ignore this email.'
  });
}

function reply_(why) {
  return ContentService.createTextOutput(JSON.stringify({ ok: !why, why: why })).setMimeType(ContentService.MimeType.JSON);
}
