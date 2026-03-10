import { describe, it, expect } from "vitest";
import {
  AppError,
  NetworkError,
  AuthError,
  ApiError,
  ServiceUnavailableError,
  getErrorMessage,
} from "../errors";

describe("Error classes", () => {
  it("AppError has code and message", () => {
    const err = new AppError("TEST", "test message");
    expect(err.code).toBe("TEST");
    expect(err.message).toBe("test message");
    expect(err.name).toBe("AppError");
    expect(err).toBeInstanceOf(Error);
  });

  it("NetworkError defaults", () => {
    const err = new NetworkError();
    expect(err.code).toBe("NETWORK_ERROR");
    expect(err.message).toContain("网络");
  });

  it("AuthError defaults", () => {
    const err = new AuthError();
    expect(err.code).toBe("AUTH_ERROR");
    expect(err.message).toContain("登录");
  });

  it("ApiError carries status", () => {
    const err = new ApiError(404, "Not found");
    expect(err.status).toBe(404);
    expect(err.code).toBe("API_ERROR");
  });

  it("ServiceUnavailableError defaults", () => {
    const err = new ServiceUnavailableError();
    expect(err.code).toBe("SERVICE_UNAVAILABLE");
  });
});

describe("getErrorMessage", () => {
  it("returns AuthError message", () => {
    expect(getErrorMessage(new AuthError("token expired"))).toBe("token expired");
  });

  it("returns NetworkError message", () => {
    expect(getErrorMessage(new NetworkError())).toContain("网络");
  });

  it("returns generic message for server ApiError", () => {
    expect(getErrorMessage(new ApiError(500))).toBe("服务器错误，请稍后重试");
  });

  it("returns message for client ApiError", () => {
    expect(getErrorMessage(new ApiError(400, "Bad request"))).toBe("Bad request");
  });

  it("handles AbortError", () => {
    const err = new DOMException("aborted", "AbortError");
    expect(getErrorMessage(err)).toBe("请求已取消");
  });

  it("handles unknown values", () => {
    expect(getErrorMessage(null)).toBe("发生未知错误");
    expect(getErrorMessage(42)).toBe("发生未知错误");
  });
});
