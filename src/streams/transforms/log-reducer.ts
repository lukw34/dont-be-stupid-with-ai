import { Transform } from 'node:stream';
import { Log, LogLevel } from '../types';

const ILLEGAL_FIELDS = ['password', 'token'] as const;
const MASK = 'Nie interesuj sie';

export const createLogRedactor = (): Transform => {
  return new Transform({
    objectMode: true,
    transform(chunk: Log, _encoding, callback) {
      if (chunk.level === LogLevel.DEBUG) {
        callback();
        return;
      }
      const chunkCopy = { ...chunk };
      ILLEGAL_FIELDS.forEach((field) => {
        if (field in chunkCopy) {
          chunkCopy[field] = MASK;
        }
      });
      this.push(chunkCopy);
      callback();
    },
  });
};
