import express from 'express';
import cors from 'cors';
import deploymentsRouter from './routes/deployments.routes';
import completionsRouter from './routes/completions.routes';
import usageRouter from './routes/usage.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/deployments', deploymentsRouter);
app.use('/v1/:deployment_id/completions', completionsRouter);
app.use('/usage', usageRouter);

export default app;
