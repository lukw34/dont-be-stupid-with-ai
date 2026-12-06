import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createLogRedactor } from './transforms/log-reducer';
import { createBatchTransform } from './transforms/batch';
import { Log } from './types';
import { combineNDJSONChunks } from './transforms/ndjson';

const inputChunks = Readable.from([
  Buffer.from('{"level":"debug","msg":"Check'),
  Buffer.from(
    'ing cache"}\r\n{"level":"info","user":"alice","password":"secret123"}\r\n{"level":"err',
  ),
  Buffer.from(
    'or","msg":"Auth failed","token":"xyz-999"}\n\n   \n{"level":"info","msg":"Checking ',
  ),
  Buffer.from('ciastko"}\n{"level":"info","user":"mo'),
  Buffer.from('nk","password":"secret123"}'),
]);

async function run() {
  const collector = new Writable({
    objectMode: true,
    write(log: Log, _enc, cb) {
      console.log(log);
      cb();
    },
  });

  await pipeline(
    inputChunks,
    combineNDJSONChunks(),
    createBatchTransform(),
    createLogRedactor(),
    collector,
  );
}

run();
