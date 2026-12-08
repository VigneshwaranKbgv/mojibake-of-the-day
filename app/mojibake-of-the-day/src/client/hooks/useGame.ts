import { useCallback, useEffect, useState } from 'react';
import type { Reward, RunRequest, RunResponse, StateResponse } from '../../shared/api';

export const useGame = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [reward, setReward] = useState<Reward | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setState(await res.json());
      } catch (err) {
        console.error('Failed to load state', err);
        setError('Could not load today’s run. Try again in a moment.');
      }
    };
    void load();
  }, []);

  const submitRun = useCallback(async (run: RunRequest) => {
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(run),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: RunResponse = await res.json();
      setState(data.state);
      setNewBest(data.newBest);
      setReward(data.reward);
    } catch (err) {
      console.error('Failed to save run', err);
    }
  }, []);

  return { state, error, newBest, reward, submitRun };
};
