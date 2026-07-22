const { Channel } = require('../types');

class SmsProvider {
  constructor() {
    this.channel = Channel.SMS;
  }

  async send(recipient, title, body) {
    console.log(`[SMS] Sending to ${recipient}`);
    console.log(`  Message: ${title} - ${body}`);
    console.log(`[SMS] Delivered successfully to ${recipient}`);
    return true;
  }
}

module.exports = { SmsProvider };
