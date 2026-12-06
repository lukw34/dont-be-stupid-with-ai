import { Transform, TransformCallback } from 'node:stream';
import { Log, PushFunction } from '../types';

const BUFFER_SIZE = 2;

const processBatch = async (logs: Log[]): Promise<Log[]> => {
  return new Promise((resolve) => {
    setTimeout(
      () => {
        const timestamp = new Date().toISOString();
        resolve(logs.map((l) => ({ ...l, timestamp })));
      },
      Math.floor(Math.random() * 2000) + 500,
    );
  });
};

export const createBatchTransform = (): Transform => {
  let buffer: Log[] = [];

  const flushBuffer = async (push: PushFunction, callback: TransformCallback) => {
    const batch = buffer;
    buffer = [];
    const processed = await processBatch(batch);
    processed.forEach((item) => push(item));
    callback();
  };

  return new Transform({
    objectMode: true,
    async transform(chunk: Log, _encoding, callback: TransformCallback) {
      buffer.push(chunk);
      if (buffer.length < BUFFER_SIZE) {
        callback();
      } else {
        await flushBuffer((chunk) => this.push(chunk), callback);
      }
    },
    async flush(callback) {
      await flushBuffer((chunk) => this.push(chunk), callback);
    },
  });
};
