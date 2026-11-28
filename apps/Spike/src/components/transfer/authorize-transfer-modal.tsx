import PinCodeDots from '@/components/onboarding/PinCodeDots';
import PinKeypad from '@/components/onboarding/PinKeypad';
import { getLocalAuthentication } from '@/utils/local-auth';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'react-native-toastify-expo';

type AuthorizeTransferModalProps = {
    visible: boolean;
    onClose: () => void;
    onAuthorized: () => void;
};

export default function AuthorizeTransferModal({
    visible,
    onClose,
    onAuthorized,
}: AuthorizeTransferModalProps) {
    const insets = useSafeAreaInsets();
    const [pin, setPin] = useState('');
    const [pinError, setPinError] = useState<string | undefined>(undefined);
    const [showFaceIdBadge, setShowFaceIdBadge] = useState(false);

    const isIOS = Platform.OS === 'ios';
    const biometricLabel = isIOS ? 'Use Face ID' : 'Use Fingerprint';

    useEffect(() => {
        if (!visible) {
            setPin('');
            setPinError(undefined);
            setShowFaceIdBadge(false);
        }
    }, [visible]);

    const handleDigitPress = (digit: string) => {
        if (pin.length >= 4) return;
        setPinError(undefined);
        const nextPin = `${pin}${digit}`;
        setPin(nextPin);

        if (nextPin.length === 4) {
            setTimeout(() => {
                onAuthorized();
            }, 180);
        }
    };

    const handleDeletePress = () => {
        setPinError(undefined);
        setPin((prev) => prev.slice(0, -1));
    };

    const handleUseBiometric = async () => {
        setShowFaceIdBadge(true);
        try {
            const LocalAuthentication = getLocalAuthentication();
            if (LocalAuthentication) {
                const [hasHardware, isEnrolled] = await Promise.all([
                    LocalAuthentication.hasHardwareAsync().catch(() => false),
                    LocalAuthentication.isEnrolledAsync().catch(() => false),
                ]);

                if (hasHardware && isEnrolled) {
                    const result = await LocalAuthentication.authenticateAsync({
                        promptMessage: 'Authorize bank transfer',
                        cancelLabel: 'Cancel',
                        disableDeviceFallback: false,
                    });

                    setShowFaceIdBadge(false);
                    if (result.success) {
                        onAuthorized();
                    } else if (
                        result.error !== 'user_cancel' &&
                        result.error !== 'system_cancel'
                    ) {
                        toast.error('Biometric authorization failed. Please use your PIN.');
                    }
                    return;
                }
            }

            // Fallback when running on a simulator or device without enrolled biometrics
            setTimeout(() => {
                setShowFaceIdBadge(false);
                onAuthorized();
            }, 850);
        } catch {
            setShowFaceIdBadge(false);
            toast.error('Unable to authenticate with biometrics. Please enter your PIN.');
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-end bg-black/35">
                <Pressable className="flex-1" onPress={onClose} />

                {/* Face ID verification overlay matching design */}
                {showFaceIdBadge ? (
                    <View className="absolute inset-0 items-center justify-start pt-20 pointer-events-none">
                        <View className="w-[116px] h-[116px] rounded-[28px] bg-black items-center justify-center">
                            <SymbolView
                                name={{
                                    ios: 'faceid',
                                    android: 'fingerprint',
                                    web: 'fingerprint',
                                }}
                                size={56}
                                tintColor="#6EF66E"
                            />
                        </View>
                    </View>
                ) : null}

                {/* Bottom Sheet Container */}
                <View className="bg-white rounded-t-[32px] overflow-hidden">
                    {/* Handle */}
                    <View className="w-full items-center pt-3 pb-1">
                        <View className="w-10 h-1 rounded-full bg-[#C7C7CC]" />
                    </View>

                    {/* Close button */}
                    <View className="px-5 pt-1">
                        <Pressable
                            onPress={onClose}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Close authorization"
                            className="w-11 h-11 rounded-full bg-white items-center justify-center active:opacity-75"
                            style={{
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.08,
                                shadowRadius: 8,
                                elevation: 3,
                            }}
                        >
                            <SymbolView
                                name={{
                                    ios: 'xmark',
                                    android: 'close',
                                    web: 'close',
                                }}
                                size={17}
                                weight="medium"
                                tintColor="#18181B"
                            />
                        </Pressable>
                    </View>

                    {/* Title + PIN dots + Face ID button */}
                    <View className="px-6 pt-3 pb-7 items-center">
                        <Text className="font-figtree-bold text-[26px] leading-8 tracking-[-0.4px] text-text-black text-center">
                            Authorize transfer
                        </Text>
                        <Text className="font-inter-regular text-sm text-text-body text-center mt-1.5">
                            Enter your 4-digit transaction PIN
                        </Text>

                        <View className="mt-8 mb-8">
                            <PinCodeDots
                                length={4}
                                filledCount={pin.length}
                                error={pinError}
                            />
                        </View>

                        <Pressable
                            onPress={() => void handleUseBiometric()}
                            accessibilityRole="button"
                            accessibilityLabel={biometricLabel}
                            className="flex-row items-center justify-center gap-2 bg-[#6CF56C] rounded-full px-6 py-3.5 active:opacity-85"
                        >
                            <SymbolView
                                name={{
                                    ios: 'faceid',
                                    android: 'fingerprint',
                                    web: 'fingerprint',
                                }}
                                size={20}
                                weight="medium"
                                tintColor="#143D14"
                            />
                            <Text className="font-inter-medium text-[15px] text-[#143D14]">
                                {biometricLabel}
                            </Text>
                        </Pressable>
                    </View>

                    {/* Numeric Keypad */}
                    <View
                        className="bg-[#E5E7EB]"
                        style={{ paddingBottom: Math.max(insets.bottom, 8) }}
                    >
                        <PinKeypad
                            onDigitPress={handleDigitPress}
                            onDeletePress={handleDeletePress}
                            disabled={showFaceIdBadge}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
}
