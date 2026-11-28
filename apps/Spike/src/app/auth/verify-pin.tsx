import PinCodeDots from '@/components/onboarding/PinCodeDots';
import PinKeypad from '@/components/onboarding/PinKeypad';
import { STORAGE_KEY } from '@/constants/storage-keys';
import {
    useCreateBiometricChallenge,
    useRefreshToken,
    useVerifyBiometric,
    useVerifyPin,
} from '@/hooks/use-auth';
import { useDeviceId } from '@/hooks/use-device-id';
import { useActiveUserState } from '@/states/active-user-state';
import { signBiometricChallenge } from '@/utils/biometric-keys';
import { getLocalAuthentication } from '@/utils/local-auth';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { SymbolView } from 'expo-symbols';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import { toast } from 'react-native-toastify-expo';

const PIN_LENGTH = 4;

const VerifyPinScreen = () => {
    const user = useActiveUserState((state) => state.user);
    const clearUser = useActiveUserState((state) => state.clearUser);
    const deviceId = useDeviceId();

    const { verifyPin, isPending: isVerifyingPin } = useVerifyPin();
    const { refreshToken, isPending: isRefreshingToken } = useRefreshToken();
    const { createBiometricChallenge, isPending: isRequestingChallenge } =
        useCreateBiometricChallenge();
    const { verifyBiometric, isPending: isVerifyingBiometric } = useVerifyBiometric();

    const [pin, setPin] = useState('');
    const [error, setError] = useState<string | undefined>(undefined);
    const [canUseBiometric, setCanUseBiometric] = useState(false);
    const [isPromptingBiometric, setIsPromptingBiometric] = useState(false);
    const hasAutoPromptedRef = useRef(false);

    const isIOS = Platform.OS === 'ios';
    const biometricLabel = isIOS ? 'Use Face ID' : 'Use Fingerprint';

    const isBusy =
        isVerifyingPin ||
        isRefreshingToken ||
        isPromptingBiometric ||
        isRequestingChallenge ||
        isVerifyingBiometric;

    const persistSessionAndEnter = useCallback(
        (tokens: { accessToken: string; refreshToken?: string; sessionId?: string }) => {
            SecureStore.setItem(STORAGE_KEY.TOKEN, tokens.accessToken);
            if (tokens.refreshToken) {
                SecureStore.setItem(STORAGE_KEY.REFRESH_TOKEN, tokens.refreshToken);
            }
            if (tokens.sessionId) {
                SecureStore.setItem(STORAGE_KEY.SESSION_ID, tokens.sessionId);
            }

            if (router.canDismiss()) {
                router.dismissAll();
            }
            router.replace('/dashboard/home');
        },
        [],
    );

    const handleBiometricVerify = useCallback(async () => {
        if (isBusy) return;

        const privateKeyBase64 = SecureStore.getItem(STORAGE_KEY.BIOMETRIC_PRIVATE_KEY);
        if (!privateKeyBase64 || !deviceId) {
            toast.error('Biometric credentials not found. Please enter your PIN.');
            return;
        }

        const LocalAuthentication = getLocalAuthentication();
        if (!LocalAuthentication) return;

        setIsPromptingBiometric(true);
        try {
            const authResult = await LocalAuthentication.authenticateAsync({
                promptMessage: `Unlock SPIKE with ${isIOS ? 'Face ID' : 'Fingerprint'}`,
                cancelLabel: 'Use PIN',
                disableDeviceFallback: false,
            });

            if (!authResult.success) {
                if (
                    authResult.error !== 'user_cancel' &&
                    authResult.error !== 'system_cancel' &&
                    authResult.error !== 'app_cancel'
                ) {
                    toast.error(
                        `${isIOS ? 'Face ID' : 'Fingerprint'} verification failed. Please try again or enter your PIN.`,
                    );
                }
                return;
            }

            const challengeResponse = await createBiometricChallenge({
                body: {
                    deviceId,
                    userId: user?.id,
                },
                params: null,
                query: null,
            });

            const challengeData = challengeResponse?.data;
            if (!challengeData?.challengeId || !challengeData?.challenge) {
                throw new Error('Could not start biometric verification.');
            }

            const signature = signBiometricChallenge(
                challengeData.challenge,
                privateKeyBase64,
            );

            const verifyResponse = await verifyBiometric({
                body: {
                    deviceId,
                    challengeId: challengeData.challengeId,
                    signature,
                    userId: user?.id,
                },
                params: null,
                query: null,
            });

            const tokens = verifyResponse?.data;
            if (!tokens?.accessToken) {
                throw new Error('Could not verify biometric session.');
            }

            persistSessionAndEnter(tokens);
        } catch (err: any) {
            const msg =
                typeof err?.message === 'string'
                    ? err.message
                    : 'Biometric verification failed. Please enter your PIN.';
            toast.error(msg);
        } finally {
            setIsPromptingBiometric(false);
        }
    }, [
        createBiometricChallenge,
        deviceId,
        isBusy,
        isIOS,
        persistSessionAndEnter,
        user?.id,
        verifyBiometric,
    ]);

    useEffect(() => {
        let isMounted = true;

        const checkBiometricAvailability = async () => {
            const isEnabled =
                SecureStore.getItem(STORAGE_KEY.BIOMETRIC_ENABLED) === 'true';
            const hasPrivateKey = Boolean(
                SecureStore.getItem(STORAGE_KEY.BIOMETRIC_PRIVATE_KEY),
            );
            if (!isEnabled || !hasPrivateKey || !deviceId) {
                return;
            }

            const LocalAuthentication = getLocalAuthentication();
            if (!LocalAuthentication) return;

            const [hasHardware, isEnrolled] = await Promise.all([
                LocalAuthentication.hasHardwareAsync().catch(() => false),
                LocalAuthentication.isEnrolledAsync().catch(() => false),
            ]);

            if (!isMounted || !hasHardware || !isEnrolled) {
                return;
            }

            setCanUseBiometric(true);

            if (!hasAutoPromptedRef.current) {
                hasAutoPromptedRef.current = true;
                void handleBiometricVerify();
            }
        };

        void checkBiometricAvailability();

        return () => {
            isMounted = false;
        };
    }, [deviceId, handleBiometricVerify]);

    const handleSignOut = async () => {
        await Promise.all([
            SecureStore.deleteItemAsync(STORAGE_KEY.TOKEN).catch(() => { }),
            SecureStore.deleteItemAsync(STORAGE_KEY.REFRESH_TOKEN).catch(() => { }),
            SecureStore.deleteItemAsync(STORAGE_KEY.SESSION_ID).catch(() => { }),
        ]);
        clearUser();
        if (router.canDismiss()) {
            router.dismissAll();
        }
        router.replace('/auth/login');
    };

    const handleVerifyAndRefresh = async (enteredPin: string) => {
        try {
            await verifyPin({
                body: { pin: enteredPin },
                params: null,
                query: null,
            });
        } catch (err: any) {
            const msg =
                typeof err?.message === 'string'
                    ? err.message
                    : 'Incorrect PIN. Please try again.';
            setError(msg);
            toast.error(msg);
            return;
        }

        try {
            const storedRefreshToken = SecureStore.getItem(STORAGE_KEY.REFRESH_TOKEN);
            if (!storedRefreshToken) {
                throw new Error('Session expired. Please sign in again.');
            }

            const refreshResponse = await refreshToken({
                body: { refreshToken: storedRefreshToken },
                params: null,
                query: null,
            });

            const tokens = refreshResponse?.data;
            if (!tokens?.accessToken) {
                throw new Error('Could not refresh session. Please sign in again.');
            }

            persistSessionAndEnter(tokens);
        } catch (err: any) {
            const msg =
                typeof err?.message === 'string'
                    ? err.message
                    : 'Session expired. Please sign in again.';
            toast.error(msg);
            await handleSignOut();
        }
    };

    const handleDigitPress = (digit: string) => {
        if (isBusy) return;

        const base = error ? '' : pin;
        if (base.length >= PIN_LENGTH) return;

        const nextPin = base + digit;
        setPin(nextPin);
        if (error) setError(undefined);

        if (nextPin.length === PIN_LENGTH) {
            void handleVerifyAndRefresh(nextPin);
        }
    };

    const handleDeletePress = () => {
        if (isBusy) return;

        if (error) {
            setError(undefined);
            setPin('');
            return;
        }

        setPin((prev) => prev.slice(0, -1));
    };

    const greetingName = user?.firstName?.trim();

    return (
        <View className="flex-1 bg-white justify-between">
            {/* Top bar */}
            <View className="h-12 px-5 flex-row items-center justify-end">
                <Pressable
                    onPress={handleSignOut}
                    disabled={isBusy}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Sign out"
                >
                    <Text className="font-figtree-medium text-sm text-primary">
                        Use another account
                    </Text>
                </Pressable>
            </View>

            {/* Center illustration, copy, and PIN indicators */}
            <View className="flex-1 items-center justify-center px-6">
                <Image
                    source={require('../../../assets/images/onboarding/pin-lock-open.png')}
                    contentFit="contain"
                    style={{ width: 95, height: 120 }}
                />

                <View className="mt-6 items-center gap-3 w-full">
                    <Text className="font-figtree-bold text-[32px] leading-[34px] tracking-[-0.64px] text-text-black text-center">
                        {greetingName ? `Welcome back, ${greetingName}` : 'Enter your PIN'}
                    </Text>
                    <Text className="font-inter-regular text-sm leading-5 tracking-[-0.14px] text-text-body text-center px-4">
                        Enter your 4-digit transaction PIN to unlock your account.
                    </Text>
                </View>

                <View className="mt-10 items-center min-h-[64px]">
                    <PinCodeDots
                        length={PIN_LENGTH}
                        filledCount={pin.length}
                        error={error}
                    />
                    {isBusy ? (
                        <ActivityIndicator
                            size="small"
                            color="#0C490C"
                            style={{ marginTop: 12 }}
                        />
                    ) : null}
                </View>

                {canUseBiometric ? (
                    <Pressable
                        onPress={() => void handleBiometricVerify()}
                        disabled={isBusy}
                        accessibilityRole="button"
                        accessibilityLabel={biometricLabel}
                        className="mt-6 flex-row items-center justify-center gap-2 bg-[#EBFCEB] rounded-full px-5 py-3 active:opacity-80"
                    >
                        <SymbolView
                            name={{
                                ios: 'faceid',
                                android: 'fingerprint',
                                web: 'fingerprint',
                            }}
                            size={20}
                            weight="medium"
                            tintColor="#0C490C"
                        />
                        <Text className="font-figtree-medium text-[15px] text-[#0C490C]">
                            {biometricLabel}
                        </Text>
                    </Pressable>
                ) : null}
            </View>

            {/* Custom Numeric Keypad */}
            <PinKeypad
                onDigitPress={handleDigitPress}
                onDeletePress={handleDeletePress}
                disabled={isBusy}
            />
        </View>
    );
};

export default VerifyPinScreen;
