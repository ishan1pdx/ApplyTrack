const express = require('express');

const app = express();

app.use(express.json());

// Confirms that the API server is running.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'ApplyTrack API is running',
  });
});


module.exports = app;
