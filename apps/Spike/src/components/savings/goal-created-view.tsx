import { formatNaira } from '@/components/transfer/transfer-data';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type GoalCreatedViewProps = {
    goalName: string;
    targetAmount: number;
    autoSaveEnabled: boolean;
    autoSaveAmount: number;
    firstAutoSaveDateLabel: string;
    onAddMoneyNow: () => void;
    onDone: () => void;
};

const SUNBURST_ANGLES = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5];

export default function GoalCreatedView({
    goalName,
    targetAmount,
    autoSaveEnabled,
    autoSaveAmount,
    firstAutoSaveDateLabel,
    onAddMoneyNow,
    onDone,
}: GoalCreatedViewProps) {
    const insets = useSafeAreaInsets();
    const scale = useSharedValue(0.7);

    useEffect(() => {
        scale.value = withSpring(1, {
            damping: 12,
            stiffness: 140,
        });
    }, [scale]);

    const animatedHeroStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <View
            className="flex-1 bg-[#0B460B] overflow-hidden"
            style={{
                paddingTop: Math.max(insets.top, 20) + 12,
                paddingBottom: Math.max(insets.bottom, 20) + 12,
            }}
        >
            <StatusBar style="light" />

            {/* Subtle Radial Sunburst Rays */}
            <View className="absolute inset-0 items-center justify-center pointer-events-none">
                {SUNBURST_ANGLES.map((angle) => (
                    <View
                        key={angle}
                        className="absolute w-[18px] h-[580px] bg-white/[0.04]"
                        style={{ transform: [{ rotate: `${angle}deg` }] }}
                    />
                ))}
            </View>

            {/* Center Content */}
            <View className="flex-1 items-center justify-center px-8">
                <Animated.View
                    style={animatedHeroStyle}
                    className="relative w-[160px] h-[146px] items-center justify-center mb-5"
                >
                    {/* Purple Sparkles Top Left */}
                    <View className="absolute left-2 top-3 z-10">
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
                    <View className="absolute left-10 top-1 z-10">
                        <SymbolView
                            name={{
                                ios: 'sparkle',
                                android: 'auto_awesome',
                                web: 'auto_awesome',
                            }}
                            size={16}
                            tintColor="#A855F7"
                        />
                    </View>

                    {/* Piggy Bank Artwork */}
                    <Image
                        source={require('@/assets/images/piggybank.png')}
                        contentFit="contain"
                        style={{ width: 136, height: 136 }}
                    />

                    {/* Gold Naira Coin Bottom Right */}
                    <View
                        className="absolute right-2 bottom-4 w-11 h-11 rounded-full bg-[#F59E0B] border-[3px] border-[#FDE68A] items-center justify-center"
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

                <Text className="font-inter-medium text-[15px] text-white/90 text-center">
                    Goal created
                </Text>

                <Text className="font-figtree-bold text-[44px] leading-[52px] tracking-[-1px] text-white text-center mt-1.5">
                    {formatNaira(targetAmount, false)}
                </Text>

                <Text className="font-inter-regular text-[15px] leading-6 text-white/85 text-center mt-2.5 max-w-[290px]">
                    {autoSaveEnabled
                        ? `Your first ${formatNaira(autoSaveAmount, false)} auto-save for ${goalName} is on ${firstAutoSaveDateLabel}.`
                        : `Your ${goalName} goal is ready. Add money anytime at your own pace.`}
                </Text>
            </View>

            {/* Bottom Actions */}
            <View className="px-5 gap-3">
                <Pressable
                    onPress={onAddMoneyNow}
                    accessibilityRole="button"
                    accessibilityLabel="Add money now"
                    className="w-full h-[54px] rounded-full bg-white items-center justify-center active:opacity-85"
                >
                    <Text className="font-inter-medium text-base text-text-black">
                        Add money now
                    </Text>
                </Pressable>

                <Pressable
                    onPress={onDone}
                    accessibilityRole="button"
                    accessibilityLabel="Done"
                    className="w-full h-[54px] rounded-full border border-white/40 items-center justify-center active:opacity-75"
                >
                    <Text className="font-inter-medium text-base text-white">
                        Done
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}
