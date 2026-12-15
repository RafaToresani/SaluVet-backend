import { Options } from 'pino-http';
import {
  generateRequestId,
  levelByStatus,
  serializeError,
  serializeRequest,
  serializeResponse,
} from './utils/logger.utils';

export function createLoggerOptions(level: string): Options {
  return {
    level,
    genReqId: generateRequestId,
    customLogLevel: levelByStatus,
    quietReqLogger: true,
    serializers: {
      req: serializeRequest,
      res: serializeResponse,
      err: serializeError,
    },
  };
}
