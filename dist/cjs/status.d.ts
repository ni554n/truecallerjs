/**
 * Status codes returned in the `status` field of the onboarding responses
 * (/v3/sendOnboardingOtp and /v1/verifyOnboardingOtp), taken from
 * com.truecaller.account.network.TokenResponseDto / TokenErrorResponseDto.
 */
export declare const LoginStatus: {
    readonly TOKEN_SENT: 1;
    readonly VERIFIED: 2;
    readonly ALREADY_VERIFIED: 3;
    readonly REQUEST_ID_LIMIT_REACHED: 4;
    readonly PHONE_NUMBER_LIMIT_REACHED: 5;
    readonly PHONE_NUMBER_BLOCKED_REUSE: 6;
    readonly TOKEN_RETRY_LIMIT_REACHED: 7;
    readonly TOKEN_TIMED_OUT: 8;
    readonly TOKEN_PENDING: 9;
    readonly TOKEN_INVALID: 11;
    readonly SUCCESS_NOT_STORED: 12;
    readonly PHONE_NUMBER_BLOCKED: 21;
    readonly NUMBER_MISMATCH: 24;
    readonly ALREADY_VERIFIED_SAME_PHONE_NUMBER: 700;
    readonly ATTESTATION_REQUIRED: 20001;
    readonly VERIFICATION_FAILED_THROTTLED: 20002;
    readonly VERIFICATION_FAILED: 20003;
    readonly INVALID_BODY_FORMAT: 40001;
    readonly APPLICATION_NOT_SUPPORTED: 40002;
    readonly INVALID_PHONE_NUMBER: 40003;
    readonly CLIENT_SECRET_WRONG: 40004;
    readonly NUMBER_ALREADY_REGISTERED: 40011;
    readonly INCORRECT_PRIVACY_SELECTION: 40012;
    readonly NUMBER_BLOCKED: 40106;
    readonly MOBILE_SERVICES_MISSING: 40302;
    readonly SERVICE_UNAVAILABLE: 40306;
    readonly VERIFICATION_UNAVAILABLE_LEGAL: 45101;
    readonly INTERNAL_SERVER_ERROR: 50002;
};
export type LoginStatusCode = (typeof LoginStatus)[keyof typeof LoginStatus];
