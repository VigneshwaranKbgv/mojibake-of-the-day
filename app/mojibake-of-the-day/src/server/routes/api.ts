import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import type { RunResponse, StateResponse } from '../../shared/api';
import { isRunRequest, readState, recordRun } from '../core/daily';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

const who = async () => (await reddit.getCurrentUsername()) ?? 'anonymous';

api.get('/state', async (c) => {
  try {
    return c.json<StateResponse>(await readState(await who()));
  } catch (error) {
    console.error('state error', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not load today’s run' }, 500);
  }
});

api.post('/run', async (c) => {
  try {
    const body: unknown = await c.req.json();
    if (!isRunRequest(body)) return c.json<ErrorResponse>({ status: 'error', message: 'Bad run' }, 400);
    const { state, newBest, reward } = await recordRun(await who(), body);
    return c.json<RunResponse>({ type: 'run', state, newBest, reward });
  } catch (error) {
    console.error('run error', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not save your run' }, 500);
  }
});
