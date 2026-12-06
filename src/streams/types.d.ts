export enum LogLevel {
  INFO = 'info',
  DEBUG = 'debug',
  ERROR = 'error',
}

export interface Log {
  level: LogLevel;
  msg: string;
  token?: string;
  password?: string;
  timestamp?: string;
}

type PushFunction = (chunk: unknown) => boolean;
