const { Channel } = require('../types');

class InAppProvider {
  constructor() {
    this.channel = Channel.IN_APP;
  }

  async send(recipient, title, body) {
    console.log(`[IN-APP] Storing notification for ${recipient}`);
    console.log(`  Title: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[IN-APP] Notification stored for ${recipient}`);
    return true;
  }
}

module.exports = { InAppProvider };
