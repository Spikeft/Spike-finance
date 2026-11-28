import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatNaira } from './transfer-data';

type TransferStatusViewProps = {
    status: 'sending' | 'success';
    amount: number;
    recipientName: string;
    onClose: () => void;
    onViewTransaction: () => void;
};

const SUNBURST_ANGLES = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5];

export default function TransferStatusView({
    status,
    amount,
    recipientName,
    onClose,
    onViewTransaction,
}: TransferStatusViewProps) {
    const insets = useSafeAreaInsets();
    const spin = useSharedValue(0);
    const badgeScale = useSharedValue(0.6);

    useEffect(() => {
        if (status === 'sending') {
            spin.value = 0;
            spin.value = withRepeat(
                withTiming(360, {
                    duration: 1050,
                    easing: Easing.linear,
                }),
                -1,
                false,
            );
        } else {
            badgeScale.value = 0.6;
            badgeScale.value = withSpring(1, {
                damping: 12,
                stiffness: 150,
            });
        }
    }, [status, spin, badgeScale]);

    const spinnerStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${spin.value}deg` }],
    }));

    const badgeAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: badgeScale.value }],
    }));

    const formattedAmount = formatNaira(amount, false);

    return (
        <View
            className="flex-1 bg-[#0B460B] overflow-hidden"
            style={{
                paddingTop: Math.max(insets.top, 20) + 12,
                paddingBottom: Math.max(insets.bottom, 20) + 12,
            }}
        >
            <StatusBar style="light" />

            {/* Subtle Sunburst Rays for Success */}
            {status === 'success' ? (
                <View className="absolute inset-0 items-center justify-center pointer-events-none">
                    {SUNBURST_ANGLES.map((angle) => (
                        <View
                            key={angle}
                            className="absolute w-[18px] h-[560px] bg-white/[0.04]"
                            style={{ transform: [{ rotate: `${angle}deg` }] }}
                        />
                    ))}
                </View>
            ) : null}

            {/* Top Close Button */}
            <View className="px-5">
                <Pressable
                    onPress={onClose}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                    className="w-11 h-11 rounded-full bg-white/10 border border-white/15 items-center justify-center active:opacity-75"
                >
                    <SymbolView
                        name={{
                            ios: 'xmark',
                            android: 'close',
                            web: 'close',
                        }}
                        size={17}
                        weight="medium"
                        tintColor="#FFFFFF"
                    />
                </Pressable>
            </View>

            {/* Center Content */}
            <View className="flex-1 items-center justify-center px-8">
                {status === 'sending' ? (
                    <View className="items-center">
                        {/* Smooth Spinner Ring */}
                        <Animated.View
                            style={spinnerStyle}
                            className="w-[74px] h-[74px] rounded-full border-[5px] border-white/20 border-t-white border-r-white/80 mb-7"
                        />
                        <Text className="font-figtree-semibold text-[22px] leading-8 text-white text-center">
                            Sending {formattedAmount} to{'\n'}
                            {recipientName}
                        </Text>
                    </View>
                ) : (
                    <View className="items-center">
                        {/* Glossy Green Checkmark + Sparkles + Naira Coin */}
                        <Animated.View
                            style={badgeAnimatedStyle}
                            className="relative w-[132px] h-[132px] items-center justify-center mb-5"
                        >
                            {/* Purple Sparkles Top Left */}
                            <View className="absolute -left-2 top-1 z-10">
                                <SymbolView
                                    name={{
                                        ios: 'sparkle',
                                        android: 'auto_awesome',
                                        web: 'auto_awesome',
                                    }}
                                    size={30}
                                    tintColor="#C084FC"
                                />
                            </View>
                            <View className="absolute left-7 -top-1 z-10">
                                <SymbolView
                                    name={{
                                        ios: 'sparkle',
                                        android: 'auto_awesome',
                                        web: 'auto_awesome',
                                    }}
                                    size={18}
                                    tintColor="#A855F7"
                                />
                            </View>

                            {/* Main Green Circle */}
                            <View
                                className="w-[104px] h-[104px] rounded-full bg-[#4ADE26] border-[4px] border-[#86FF6A] items-center justify-center"
                                style={{
                                    shadowColor: '#4ADE26',
                                    shadowOffset: { width: 0, height: 8 },
                                    shadowOpacity: 0.45,
                                    shadowRadius: 20,
                                    elevation: 10,
                                }}
                            >
                                <SymbolView
                                    name={{
                                        ios: 'checkmark',
                                        android: 'check',
                                        web: 'check',
                                    }}
                                    size={46}
                                    weight="bold"
                                    tintColor="#F0FDF4"
                                />
                            </View>

                            {/* Gold Naira Coin Bottom Right */}
                            <View
                                className="absolute right-1 bottom-2 w-11 h-11 rounded-full bg-[#F59E0B] border-[3px] border-[#FDE68A] items-center justify-center"
                                style={{
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 6,
                                }}
                            >
                                <Text className="font-figtree-bold text-[19px] text-white">
                                    ₦
                                </Text>
                            </View>
                        </Animated.View>

                        <Text className="font-figtree-bold text-[44px] leading-[52px] tracking-[-1px] text-white text-center">
                            {formattedAmount}
                        </Text>
                        <Text className="font-inter-medium text-base text-white/90 text-center mt-2">
                            Sent to {recipientName}
                        </Text>
                    </View>
                )}
            </View>

            {/* Bottom Action Button on Success */}
            {status === 'success' ? (
                <View className="px-5">
                    <Pressable
                        onPress={onViewTransaction}
                        accessibilityRole="button"
                        accessibilityLabel="View transaction"
                        className="w-full h-[54px] rounded-full bg-white items-center justify-center active:opacity-85"
                    >
                        <Text className="font-inter-medium text-base text-text-black">
                            View transaction
                        </Text>
                    </Pressable>
                </View>
            ) : (
                <View className="h-[54px]" />
            )}
        </View>
    );
}
