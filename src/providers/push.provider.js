const { Channel } = require('../types');

class PushProvider {
  constructor() {
    this.channel = Channel.PUSH;
  }

  async send(recipient, title, body) {
    console.log(`[PUSH] Sending push notification to ${recipient}`);
    console.log(`  Title: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[PUSH] Delivered successfully to ${recipient}`);
    return true;
  }
}

module.exports = { PushProvider };
