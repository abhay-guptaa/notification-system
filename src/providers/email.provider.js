const { Channel } = require('../types');

class EmailProvider {
  constructor() {
    this.channel = Channel.EMAIL;
  }

  async send(recipient, title, body) {
    console.log(`[EMAIL] Sending to ${recipient}`);
    console.log(`  Subject: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[EMAIL] Delivered successfully to ${recipient}`);
    return true;
  }
}

module.exports = { EmailProvider };
