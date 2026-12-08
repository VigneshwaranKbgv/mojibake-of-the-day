import { reddit } from '@devvit/web/server';
import { today } from './daily';

export const createPost = async () =>
  await reddit.submitCustomPost({
    title: `Glitch Exorcist #${today() + 1}: purge the corruption, 60 seconds`,
  });
