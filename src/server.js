const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

const { app } = createApp();

app.listen(PORT, () => {
  console.log(`Notification service running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
