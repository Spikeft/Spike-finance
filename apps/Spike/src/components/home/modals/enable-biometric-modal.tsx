import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import CustomButton from '@/components/ui/custom-button';
import { STORAGE_KEY } from '@/constants/storage-keys';
import { useRegisterBiometric } from '@/hooks/use-auth';
import { useDeviceId } from '@/hooks/use-device-id';
import { generateBiometricKeyPair } from '@/utils/biometric-keys';
import { getLocalAuthentication } from '@/utils/local-auth';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { toast } from 'react-native-toastify-expo';

type EnableBiometricModalProps = {
    visible: boolean;
    onClose: () => void;
    onSuccess?: () => void;
};

const EnableBiometricModal = ({
    visible,
    onClose,
    onSuccess,
}: EnableBiometricModalProps) => {
    const deviceId = useDeviceId();
    const { registerBiometric, isPending } = useRegisterBiometric();
    const [isAuthenticating, setIsAuthenticating] = useState(false);

    const isIOS = Platform.OS === 'ios';
    const biometricLabel = isIOS ? 'Face ID' : 'Fingerprint';
    const isBusy = isAuthenticating || isPending;

    const handleDismiss = () => {
        if (isBusy) return;
        SecureStore.setItem(STORAGE_KEY.BIOMETRIC_PROMPT_DISMISSED, 'true');
        onClose();
    };

    const handleEnableBiometric = async () => {
        if (isBusy) return;

        setIsAuthenticating(true);
        try {
            const LocalAuthentication = getLocalAuthentication();
            if (!LocalAuthentication) {
                toast.error(
                    `${biometricLabel} requires an updated app build. Please update Spike from TestFlight.`,
                );
                return;
            }

            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            if (!hasHardware) {
                toast.error(`${biometricLabel} is not available on this device.`);
                return;
            }

            const isEnrolled = await LocalAuthentication.isEnrolledAsync();
            if (!isEnrolled) {
                toast.error(
                    `Please set up ${biometricLabel} in your device settings first.`,
                );
                return;
            }

            const authResult = await LocalAuthentication.authenticateAsync({
                promptMessage: `Enable ${biometricLabel} for SPIKE`,
                cancelLabel: 'Cancel',
                disableDeviceFallback: false,
            });

            if (!authResult.success) {
                if (
                    authResult.error !== 'user_cancel' &&
                    authResult.error !== 'system_cancel'
                ) {
                    toast.error(`${biometricLabel} verification failed. Please try again.`);
                }
                return;
            }

            if (!deviceId) {
                toast.error('Unable to identify this device. Please try again.');
                return;
            }

            const { privateKeyBase64, publicKeyPem, keyAlgorithm } =
                generateBiometricKeyPair();

            await registerBiometric({
                body: {
                    deviceId,
                    publicKey: publicKeyPem,
                    keyAlgorithm,
                    deviceName: Device.modelName ?? undefined,
                    deviceType: isIOS ? 'IOS' : 'Android',
                },
                params: null,
                query: null,
            });

            SecureStore.setItem(STORAGE_KEY.BIOMETRIC_PRIVATE_KEY, privateKeyBase64);
            SecureStore.setItem(STORAGE_KEY.BIOMETRIC_ENABLED, 'true');
            SecureStore.setItem(STORAGE_KEY.BIOMETRIC_PROMPT_DISMISSED, 'true');

            toast.success(`${biometricLabel} enabled successfully!`);
            onSuccess?.();
            onClose();
        } catch (err: any) {
            const msg =
                typeof err?.message === 'string'
                    ? err.message
                    : `Could not enable ${biometricLabel}. Please try again.`;
            toast.error(msg);
        } finally {
            setIsAuthenticating(false);
        }
    };

    return (
        <CustomBottomSheet
            visible={visible}
            onClose={handleDismiss}
            closeOnBackdropPress={!isBusy}
            style={{ backgroundColor: '#FFFFFF' }}
        >
            <View className="items-center pt-2 pb-3">
                <View className="w-16 h-16 rounded-full bg-[#EBFCEB] items-center justify-center mb-5">
                    <SymbolView
                        name={
                            isIOS
                                ? { ios: 'faceid', android: 'fingerprint', web: 'fingerprint' }
                                : { ios: 'touchid', android: 'fingerprint', web: 'fingerprint' }
                        }
                        size={34}
                        tintColor="#0C490C"
                    />
                </View>

                <Text className="font-figtree-bold text-[26px] leading-8 tracking-[-0.5px] text-text-black text-center">
                    Enable {biometricLabel}
                </Text>

                <Text className="font-inter-regular text-sm leading-5 text-text-body text-center mt-2.5 px-3">
                    {isIOS
                        ? 'Use Face ID to quickly and securely unlock your SPIKE account and approve transactions.'
                        : 'Use your Fingerprint to quickly and securely unlock your SPIKE account and approve transactions.'}
                </Text>

                <View className="w-full mt-7 gap-3">
                    <CustomButton
                        text={`Enable ${biometricLabel}`}
                        backgroundColor="#0C490C"
                        color="#FFFFFF"
                        borderRadius={100}
                        height={52}
                        width="100%"
                        isLoading={isBusy}
                        disable={isBusy}
                        onClick={handleEnableBiometric}
                    />

                    <Pressable
                        onPress={handleDismiss}
                        disabled={isBusy}
                        accessibilityRole="button"
                        className="w-full h-12 rounded-full items-center justify-center active:opacity-70"
                    >
                        <Text className="font-figtree-medium text-base text-text-body">
                            Maybe later
                        </Text>
                    </Pressable>
                </View>
            </View>
        </CustomBottomSheet>
    );
};

export default EnableBiometricModal;
