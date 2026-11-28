// General Payload
export type RequestPayload<B = null, P = null, Q = null> = {
    body: B;
    params: P;
    query: Q;
};

// Login payload
export type LoginPayload = {
    email?: string;
    phone?: string;
};

export type VerifyOtpPayload = {
    code: string;
    identifier: string;
    deviceId: string;
    deviceName: string;
    deviceType: string;
};

export type ResendOtpPayload = {
    identifier: string;
    email?: string;
    phone?: string;
};

export type UpdateUserDetailsPayload = {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    pushToken?: string;
};

export type VerifyBvnPayload = {
    bvn: string;
};

export type CreatePinPayload = {
    pin: string;
};

export type VerifyPinPayload = {
    pin: string;
};

export type RefreshTokenPayload = {
    refreshToken: string;
};

export type RegisterPushTokenPayload = {
    pushToken: string;
};

export type RegisterBiometricPayload = {
    deviceId: string;
    publicKey: string;
    keyAlgorithm?: 'ES256' | 'RS256' | 'EdDSA';
    deviceName?: string;
    deviceType?: 'IOS' | 'Android';
    location?: string;
};

export type BiometricChallengePayload = {
    deviceId: string;
    identifier?: string;
    userId?: string;
};

export type BiometricChallengeResponse = {
    challengeId: string;
    challenge: string;
    expiresAt: string;
};

export type VerifyBiometricPayload = {
    deviceId: string;
    challengeId: string;
    signature: string;
    identifier?: string;
    userId?: string;
};

export type VerifyBiometricResponse = {
    message: string;
    user: any;
    sessionId: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
};

export type CreateSpikeTagPayload = {
    tag: string;
};

export type SpikeTagResponse = {
    hasTag: boolean;
    tag: string | null;
    suggestedTag: string;
    tagRecord: {
        id: string;
        userId: string;
        tag: string;
        createdAt: string;
        updatedAt: string;
    } | null;
};
