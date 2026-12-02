// config.js — PRODUCTION settings for the public website (LT. GREMLIN, business Google account).
// Anything in this file is visible to anyone who opens the page (View Source). SUBMIT_KEY only stops
// casual bots; the order script checks every field and recalculates the price itself.
window.SC_CONFIG = {
  // Production Apps Script web app (deployment "Production v1").
  API_URL: 'https://script.google.com/macros/s/AKfycbyV4SwbFgfpWToJMxtAaU6OIPhqQqkwYQ-ip7QmMCkkdyzMY2OSfSUJdEvBvxZ2jIfy/exec',

  // Paste the production SUBMIT_KEY from setup()'s log between the quotes.
  SUBMIT_KEY: '3fdf807dee0544c99770a686876157b2',

  // Shown on the payment step.
  PAYNOW_NAME: 'Lt.G Intl Pte Ltd',
  PAYNOW_UEN: '202120233H',
  PAYNOW_QR_URL: '',        // add later, e.g. 'paynow-qr.png' placed next to design.html

  TEST_MODE: false,
  DEMO: false
};
