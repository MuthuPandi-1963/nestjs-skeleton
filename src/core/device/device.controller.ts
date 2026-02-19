import { Controller, Get, Req, Res } from '@nestjs/common';
import { DeviceService } from './device.service';
import type { Request, Response } from 'express';
import { DeviceInfo } from 'src/common/interfaces/deviceInfo';
import { ResponseEntity } from 'src/common/responser/response.entity';
@Controller('device')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

    @Get("info")
    async DeviceInfo(@Req() req : Request , @Res() res : Response) {
      const device = await this.deviceService.buildDeviceInfo(req);
      const response = ResponseEntity.info("device data fetched successfully",device);
      return  res.json(response)
    }
}
