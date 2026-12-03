const app = require('./app');

const port = process.env.PORT || 3001;

app.listen(port, () => {
  console.log(`ApplyTrack API listening on http://localhost:${port}`);
});
