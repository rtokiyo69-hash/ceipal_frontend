export const APP_ERROR_EVENT = 'vista-web:error';

export interface AppErrorEventDetail {
  message: string;
}

export function reportAppError(
  error: unknown,
  context: string,
  message = 'Something went wrong. Please try again.'
): void {
  console.error(`[vista-web] ${context}`, error);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<AppErrorEventDetail>(APP_ERROR_EVENT, { detail: { message } }));
  }
}
