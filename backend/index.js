require('dotenv').config();
const express = require('express');
const cors = require('cors');

const analyseRouter = require('./routes/analyse');
const topicsRouter = require('./routes/topics');
const sessionsRouter = require('./routes/sessions');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/analyse', analyseRouter);
app.use('/api/topics', topicsRouter);
app.use('/api/sessions', sessionsRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`SpeakUp backend running on port ${PORT}`);
});
