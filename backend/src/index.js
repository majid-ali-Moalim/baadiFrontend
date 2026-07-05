import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { router as v1Router } from './routes/v1/index.js';
import { router as legacyRouter } from './routes/legacy/index.js';

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'OK' });
});

app.use('/api/v1', v1Router);
app.use('/', legacyRouter);

const PORT = process.env.PORT || 5250;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
