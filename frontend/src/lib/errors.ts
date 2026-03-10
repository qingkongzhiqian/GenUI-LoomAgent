/**
 * Unified error class hierarchy for the application.
 *
 * Usage:
 *   throw new NetworkError("Connection timed out");
 *   throw new AuthError("Token expired");
 *   throw new ApiError(502, "Bad gateway");
 */

export class AppError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}

export class NetworkError extends AppError {
  constructor(message = "网络连接失败，请检查网络") {
    super("NETWORK_ERROR", message);
    this.name = "NetworkError";
  }
}

export class AuthError extends AppError {
  constructor(message = "登录已过期，请重新登录") {
    super("AUTH_ERROR", message);
    this.name = "AuthError";
  }
}

export class ApiError extends AppError {
  readonly status: number;

  constructor(status: number, message = "请求失败") {
    super("API_ERROR", message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "服务暂不可用，请稍后重试") {
    super("SERVICE_UNAVAILABLE", message);
    this.name = "ServiceUnavailableError";
  }
}

/**
 * Convert an unknown error into a user-facing message.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AuthError) return error.message;
  if (error instanceof NetworkError) return error.message;
  if (error instanceof ApiError) {
    if (error.status >= 500) return "服务器错误，请稍后重试";
    return error.message;
  }
  if (error instanceof AppError) return error.message;
  if (error instanceof DOMException && error.name === "AbortError") {
    return "请求已取消";
  }
  if (error instanceof Error) {
    if (error.name === "AbortError") return "请求已取消";
    if (error.message.includes("fetch")) return "网络连接失败";
    return error.message;
  }
  return "发生未知错误";
}
