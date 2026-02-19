export interface EnvConfig {
  ALLOWED_ORIGINS: string ;
  NODE_ENV: 'dev' | 'prod' | 'test';
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  LOG_LEVEL: string;
  LOG_SECRET: boolean;
  LOG_DESTINATION: string;
  REDIS_HOST: string;
  REDIS_PORT: number
  REDIS_PASSWORD: string;
  WEB_CLIENT_URL: "http://localhost:5173"

}
export const exportDefaults: EnvConfig = {
  WEB_CLIENT_URL: "http://localhost:5173",
  NODE_ENV: 'dev',
  PORT: 3000,
  DATABASE_URL: '',
  JWT_SECRET: 'PRANK',
  LOG_LEVEL: 'debug',
  LOG_SECRET: true,
  LOG_DESTINATION: '',

  REDIS_HOST: "localhost",
  REDIS_PORT: 0,
  REDIS_PASSWORD: "",
  ALLOWED_ORIGINS: ""
};

type envKeys = keyof EnvConfig