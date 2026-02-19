import { HttpStatus } from '@nestjs/common';
import { ResponseEntity } from './response.entity';
import { STATUS_CODE } from './response.code';

export type ResponseSenderType<T> = {
  statusCode: HttpStatus;
  entity: ResponseEntity<T>;
};

export class ResponseSender {
  /**
   * Core send method – builds standardized structure
   */
  static send<T>(
    entity: ResponseEntity<T>,
    statusCode?: HttpStatus
  ): ResponseSenderType<T> {
    const finalStatus =
      statusCode ?? (entity.success ? STATUS_CODE.SUCCESS : STATUS_CODE.SERVER_ERROR);

    return { statusCode: finalStatus as HttpStatus, entity };
  }

  /**
   * Shortcut for success responses
   */
  static success<T>(
    data?: T,
    message = 'Success',
    count = 0,
    statusCode: HttpStatus = HttpStatus.OK
  ): ResponseSenderType<T> {
    const entity = ResponseEntity.ok(data, message, 'success', count);
    return ResponseSender.send(entity, statusCode);
  }

  /**
   * Shortcut for error responses
   */
  static error<T>(
    message = 'Error',
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    data?: T
  ): ResponseSenderType<T> {
    const entity = ResponseEntity.fail(message, 'error', data);
    return ResponseSender.send(entity, statusCode);
  }
}
