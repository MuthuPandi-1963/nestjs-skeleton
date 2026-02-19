// logger.config.ts
import { Params } from 'nestjs-pino';
import { ENV } from 'src/config/env.Config';
import { randomUUID } from 'crypto';

const isProd = ENV.NODE_ENV === 'prod';

export const loggerConfig: Params = {
  pinoHttp: {
    level: isProd ? 'info' : 'debug',

    transport: {
      targets: [
        // Pretty logs for development
        ...(!isProd
          ? [
              {
                target: 'pino-pretty',
                options: {
                  singleLine: true,
                  colorize: true,
                },
              },
            ]
          : []),

        // Loki transport (ALWAYS enabled)
        {
          target: 'pino-loki',
          options: {
            host: 'http://localhost:3100', // since Nest runs on host
            labels: {
              app: 'nestjs-app',
              service: 'backend',
              env: ENV.NODE_ENV,
            },
            interval: 5,
            batching: true,
          },
        },
      ],
    },

    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.body.password',
        'req.body.token',
      ],
      censor: '[REDACTED]',
    },

    genReqId: (req: { headers: { [x: string]: any; }; }) => {
      return req.headers['x-request-id'] || randomUUID();
    },

    customProps: (req: { id: any; }) => ({
      context: 'HTTP',
      requestId: req.id,
      service: 'nestjs-backend',
    }),

    serializers: {
      req(req: { method: any; url: any; }) {
        return {
          method: req.method,
          url: req.url,
        };
      },
      res(res: { statusCode: any; }) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  },
};
