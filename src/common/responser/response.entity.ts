// src/common/entities/response.entity.ts

export type Code = 'info' | 'success' | 'error' | 'warning' | '' | null;

export interface ResponseJson<T> {
  success: boolean;
  message: string;
  code: Code;
  data?: T;
  count?: number;
}

export class ResponseEntity<T> implements ResponseJson<T> {
  success: boolean;
  message: string;
  code: Code;
  data?: T;
  count?: number;

  constructor(success: boolean, message: string, code: Code, data?: T, count = 0) {
    this.success = success;
    this.message = message;
    this.code = code;
    this.data = data;
    this.count = count;
  }

  // ✅ Success Response
  static ok<T>(
    data?: T,
    message = 'Success',
    code: Code = 'success',
    count = 0
  ): ResponseEntity<T> {
    return new ResponseEntity<T>(true, message, code, data, count);
  }

  // ⚠️ Informational Response
  static info<T>(message = 'Info', data?: T): ResponseEntity<T> {
    return new ResponseEntity<T>(true, message, 'info', data);
  }

  // ⚠️ Warning Response
  static warn<T>(message = 'Warning', data?: T): ResponseEntity<T> {
    return new ResponseEntity<T>(true, message, 'warning', data);
  }

  // ❌ Failure Response
  static fail<T>(
message = 'Error',code: Code = 'error', data?: T  ): ResponseEntity<T> {
    return new ResponseEntity<T>(false, message, code, data);
  }
}
