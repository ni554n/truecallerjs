"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiError = exports.normalizeApiError = exports.TruecallerApiError = void 0;
class TruecallerApiError extends Error {
    status;
    retryAfter;
    nextCallDuration;
    body;
    constructor(message, options = {}) {
        super(message);
        this.name = "TruecallerApiError";
        this.status = options.status;
        this.retryAfter = options.retryAfter;
        this.nextCallDuration = options.nextCallDuration;
        this.body = options.body;
    }
}
exports.TruecallerApiError = TruecallerApiError;
function toText(data) {
    if (typeof data === "string") {
        return data;
    }
    if (data instanceof ArrayBuffer) {
        return new TextDecoder().decode(new Uint8Array(data));
    }
    if (data instanceof Uint8Array) {
        return new TextDecoder().decode(data);
    }
    if (ArrayBuffer.isView(data)) {
        return new TextDecoder().decode(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
    }
    return undefined;
}
function parseErrorData(data) {
    if (data == null) {
        return {};
    }
    const text = toText(data);
    if (text !== undefined) {
        try {
            const parsed = JSON.parse(text);
            if (parsed && typeof parsed === "object") {
                return { body: parsed, text };
            }
        }
        catch {
            // The body is not JSON (protobuf or plain text).
        }
        return { text };
    }
    if (typeof data === "object") {
        return { body: data };
    }
    return {};
}
function parseRetryAfter(value) {
    if (value == null) {
        return undefined;
    }
    const raw = Array.isArray(value) ? value[0] : value;
    const numeric = Number(String(raw).trim());
    if (Number.isFinite(numeric) && numeric >= 0) {
        return Math.ceil(numeric);
    }
    const timestamp = Date.parse(String(raw));
    if (!Number.isNaN(timestamp)) {
        return Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
    }
    return undefined;
}
function getHeader(headers, name) {
    if (!headers || typeof headers !== "object") {
        return undefined;
    }
    const candidate = headers;
    if (typeof candidate.get === "function") {
        const value = candidate.get(name);
        return value == null ? undefined : String(value);
    }
    const value = candidate[name] ??
        candidate[name.toLowerCase()] ??
        candidate[name.toUpperCase()];
    return value == null ? undefined : String(value);
}
function createApiError(status, statusText, headers, data, fallbackMessage) {
    const retryAfter = parseRetryAfter(getHeader(headers, "retry-after"));
    const { body, text } = parseErrorData(data);
    const serverMessage = typeof body?.message === "string" && body.message.length > 0
        ? body.message
        : text && text.length <= 300 && !text.startsWith("\u0000")
            ? text
            : undefined;
    const nextCallDuration = typeof body?.nextCallDuration === "number"
        ? body.nextCallDuration
        : undefined;
    let message;
    if (status === 429) {
        const retrySeconds = retryAfter ?? nextCallDuration;
        message =
            "Truecaller rate limit exceeded (HTTP 429)" +
                (serverMessage ? `: ${serverMessage}` : "") +
                (retrySeconds !== undefined
                    ? `. Retry after ${retrySeconds} seconds.`
                    : ". Please retry later.");
    }
    else if (status) {
        message =
            `Truecaller request failed (HTTP ${status}` +
                `${statusText ? ` ${statusText}` : ""})` +
                `${serverMessage ? `: ${serverMessage}` : ""}`;
    }
    else {
        message = fallbackMessage || "Truecaller request failed";
    }
    return new TruecallerApiError(message, {
        status,
        retryAfter,
        nextCallDuration,
        body: body ?? text,
    });
}
exports.createApiError = createApiError;
function normalizeApiError(error) {
    if (error instanceof TruecallerApiError) {
        return error;
    }
    if (error instanceof Error) {
        // fetch() rejects with a TypeError for network/DNS/connection failures.
        return new TruecallerApiError(error.message, { body: error });
    }
    return new TruecallerApiError(String(error));
}
exports.normalizeApiError = normalizeApiError;
