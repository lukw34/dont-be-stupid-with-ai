import { Transform, TransformCallback } from 'node:stream';
import { PushFunction } from '../types';

const detectJSON = (itemToCheck: string, pushToStream: PushFunction) => {
  const item = itemToCheck.trim();
  if (item.length > 0) {
    try {
      pushToStream(JSON.parse(item));
    } catch (e) {
      if (e instanceof Error) {
        console.error(e.message);
      }
      throw new Error('NDJSON format error', { cause: e });
    }
  }
};

export const combineNDJSONChunks = (): Transform => {
  let jsonBuffer = '';

  const processChunks = (
    lines: string[],
    callback: TransformCallback,
    pushToStream: PushFunction,
  ) => {
    if (lines.length > 0) {
      try {
        lines.forEach((item) => detectJSON(item, pushToStream));
      } catch (e) {
        callback(e as Error);
        return;
      }
    }
    callback();
  };

  return new Transform({
    writableObjectMode: false,
    readableObjectMode: true,
    transform(chunk: string, _encoding, callback) {
      const lines = (jsonBuffer + chunk).split('\n');
      jsonBuffer = lines.pop() ?? '';
      processChunks(lines, callback, (chunk) => this.push(chunk));
    },
    flush(callback) {
      processChunks(jsonBuffer.split('\n'), callback, (chunk) => this.push(chunk));
    },
  });
};
