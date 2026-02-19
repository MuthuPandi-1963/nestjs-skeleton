import { ResponseSender, ResponseSenderType } from '../responser/response.sender';
import { RESPONSE_MESSAGE } from '../messages/response.message';

/**
 * Unified async handler for all controller or service logic.
 * Automatically handles errors and returns standardized responses.
 */
export class AsyncHandler {
  static async handle<T>(
    callback: () => Promise<ResponseSenderType<T>>
  ): Promise<ResponseSenderType<T>> {
    try {
      return await callback();
    } catch (error: any) {
      console.log("error" ,error);
      
      return ResponseSender.error(RESPONSE_MESSAGE.ERROR,500);
    }
  }
}
