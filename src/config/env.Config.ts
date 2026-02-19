import { Logger } from "@nestjs/common";
import { EnvConfig, exportDefaults } from "src/common/interfaces/env.type";

type envKeys = keyof EnvConfig

export const ENV = new Proxy(exportDefaults,{
    get(target, prop: string){
        if(!(prop in target)){
            Logger.warn(`ENV key "${prop}" is not defined in defaults`);
            return undefined;
        }

        const defaultValue = target[prop as envKeys];
        const valueStr = process.env[prop as envKeys] ?? defaultValue;

        if (typeof defaultValue === 'number') {
            const numValue = Number(valueStr);
            if (isNaN(numValue)) {
                Logger.warn(`ENV.${prop} is not a valid number, using default: ${defaultValue}`);
                return defaultValue;
            }   
            Logger.debug(`Environment key : ${prop} loaded successfully`)
            return numValue;
        }

        if (typeof defaultValue === 'string') {
            Logger.debug(`Environment key : ${prop} loaded successfully`)
            return valueStr;
        }

        Logger.debug(`Environment key : ${prop} loaded successfully`)
        return valueStr;
    }
});


export const EnvSetup = {
    isGlobal: true,
      envFilePath: [
        `.env.${ENV.NODE_ENV || 'dev'}`,
        '.env'
      ],
      ignoreEnvFile: false,
    }