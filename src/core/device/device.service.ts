// src/device/device.service.ts

import { Injectable } from '@nestjs/common';
import { Request } from 'express';
import {UAParser} from 'ua-parser-js';
import axios from 'axios';
import * as crypto from 'crypto';
import { DeviceInfo } from 'src/common/interfaces/deviceInfo';
import { RedisService } from 'src/database/redis.service';

@Injectable()
export class DeviceService {
  constructor(private readonly redis: RedisService) {}

  private extractIP(req: Request): string | null {
    const forwarded = req.headers['x-forwarded-for'] as string;
    console.log("hello",forwarded);
    
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    return (
      req.socket?.remoteAddress ||
      req.ip ||
      null
    );
  }

  private generateFingerprint(
    ip: string | null,
    browser: string,
    os: string,
    deviceType: string,
  ): string {
    const raw = `${ip}-${browser}-${os}-${deviceType}`;
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  private async getGeoFromCache(ip: string) {
    const cacheKey = `geo:${ip}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get(
        `https://ip-api.com/json/${ip}?fields=status,country,regionName,city,lat,lon,timezone,isp`,
        { timeout: 3000 }
      );

      if (response.data.status === 'success') {
        await this.redis.set(cacheKey, response.data, 86400); // 24h
        return response.data;
      }
    } catch {
      // Silent fail — geo is optional
    }

    return null;
  }

  async buildDeviceInfo(req: Request): Promise<DeviceInfo> {
    const ua = req.headers['user-agent'] || '';
    const parser = new UAParser(ua);
    const result = parser.getResult();

    const ip = this.extractIP(req);

    const browser = result.browser.name || 'Unknown';
    const os = result.os.name || 'Unknown';
    const deviceType = result.device.type || 'desktop';

    const fingerprint = this.generateFingerprint(
      ip,
      browser,
      os,
      deviceType,
    );

    const deviceInfo: DeviceInfo = {
      ip,
      browser,
      os,
      deviceType,
      fingerprint,
      geo: null, // initially null
    };

    // Async geo fetch (non-blocking)
    if (ip && ip !== '127.0.0.1' && ip !== '::1') {
      this.getGeoFromCache(ip)
        .then((geo) => {
          deviceInfo.geo = geo;
        })
        .catch(() => {});
    }
    
    return deviceInfo;
  }
}
