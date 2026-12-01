// config.example.js — copy to config.js (which git ignores) and fill in.
// Never commit real values: the seller's PayNow details, UEN or the submit key.
//
// Note: anything in this file is visible to anyone who opens the page (View Source).
// SUBMIT_KEY only stops casual bots posting junk. Real protection is on the server:
// Code.gs validates every field and recalculates the price itself.
window.SC_CONFIG = {
  // Apps Script web app URL (Deploy > Manage deployments > Web app URL, ends in /exec).
  // Leave empty to run as a demo: the review screen works but nothing is sent.
  API_URL: 'https://script.google.com/macros/s/AKfycbwHCjNptNpFlaQnCt81LSTBuEeZ-0LrrhwsFxkfk1ybxxZWrB9-cnczkevhueFKi_Ds/exec',

  // Must match the SUBMIT_KEY script property (run setup() in Code.gs to create one).
  SUBMIT_KEY: '0d1c13424d6e425f9bc79ab869ebbe37',

  // Shown on the review screen. Placeholders until the seller provides them.
  PAYNOW_NAME: 'SELLER NAME (placeholder)',
  PAYNOW_QR_URL: '',        // e.g. 'paynow-qr.png' placed in /site (git-ignored: site/paynow-qr.*)
  DEPOSIT: 50,

  // true = label everything as a test order (use with your own test Google account).
  TEST_MODE: true
};
