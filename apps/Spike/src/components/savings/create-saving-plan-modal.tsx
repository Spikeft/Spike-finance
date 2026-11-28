import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import { SymbolView } from 'expo-symbols';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type CreateSavingPlanModalProps = {
    visible: boolean;
    onClose: () => void;
    onSelectFlexibleGoal?: () => void;
    onSelectFixedSaving?: () => void;
};

export default function CreateSavingPlanModal({
    visible,
    onClose,
    onSelectFlexibleGoal,
    onSelectFixedSaving,
}: CreateSavingPlanModalProps) {
    const handleOptionPress = (callback?: () => void) => {
        onClose();
        callback?.();
    };

    return (
        <CustomBottomSheet
            visible={visible}
            onClose={onClose}
            scrollable
            style={{ backgroundColor: '#F5F5F7' }}
        >
            {/* Header */}
            <View className="mt-2">
                <Text className="font-figtree-bold text-[28px] leading-8 tracking-[-0.5px] text-text-black">
                    Create a saving plan
                </Text>
                <Text className="font-inter-regular text-sm leading-5 text-text-body mt-1.5">
                    Choose how you&apos;d like to save
                </Text>
            </View>

            {/* Plan Options */}
            <View className="mt-5 gap-3">
                {/* Flexible Goals */}
                <Pressable
                    onPress={() => handleOptionPress(onSelectFlexibleGoal)}
                    accessibilityRole="button"
                    accessibilityLabel="Flexible Goals, 10% per annum. Set a target and save at your own pace."
                    className="bg-white rounded-[24px] p-5 active:opacity-80"
                >
                    <View className="flex-row items-start justify-between">
                        <Text className="text-[36px] leading-[42px]">🎯</Text>
                        <SymbolView
                            name={{
                                ios: 'chevron.right',
                                android: 'chevron_right',
                                web: 'chevron_right',
                            }}
                            size={14}
                            weight="semibold"
                            tintColor="#6E6E73"
                        />
                    </View>

                    <View className="mt-4">
                        <View className="flex-row items-center justify-between">
                            <Text className="font-figtree-bold text-[16px] text-text-black">
                                Flexible Goals
                            </Text>
                            <Text className="font-inter-medium text-[14px] text-[#16A34A]">
                                10% p.a.
                            </Text>
                        </View>
                        <Text className="font-inter-regular text-[13px] leading-5 text-text-body mt-1">
                            Set a target and save at your own pace.
                        </Text>
                    </View>
                </Pressable>

                {/* Fixed Saving */}
                <Pressable
                    onPress={() => handleOptionPress(onSelectFixedSaving)}
                    accessibilityRole="button"
                    accessibilityLabel="Fixed Saving, up to 16% per annum. Lock your money for a set period."
                    className="bg-white rounded-[24px] p-5 active:opacity-80"
                >
                    <View className="flex-row items-start justify-between">
                        <Text className="text-[36px] leading-[42px]">🔐</Text>
                        <SymbolView
                            name={{
                                ios: 'chevron.right',
                                android: 'chevron_right',
                                web: 'chevron_right',
                            }}
                            size={14}
                            weight="semibold"
                            tintColor="#6E6E73"
                        />
                    </View>

                    <View className="mt-4">
                        <View className="flex-row items-center justify-between">
                            <Text className="font-figtree-bold text-[16px] text-text-black">
                                Fixed Saving
                            </Text>
                            <Text className="font-inter-medium text-[14px] text-[#7E22CE]">
                                up to 16% p.a.
                            </Text>
                        </View>
                        <Text className="font-inter-regular text-[13px] leading-5 text-text-body mt-1">
                            Lock your money for a set period
                        </Text>
                    </View>
                </Pressable>
            </View>
        </CustomBottomSheet>
    );
}
