'use strict';
// The logo travels inside the email as an inline (cid:) attachment, so the header
// renders without the site being publicly reachable. It is embedded as base64
// (logo-data.js) so this works on Node and on Cloudflare Workers alike.
const { LOGO_CID } = require('./layout');
const LOGO_BASE64 = require('./logo-data');

function attachments() {
  return [
    {
      filename: 'curiosity-corner.png',
      content: LOGO_BASE64,
      contentType: 'image/png',
      inlineContentId: LOGO_CID,
    },
  ];
}

module.exports = { attachments, LOGO_CID };
