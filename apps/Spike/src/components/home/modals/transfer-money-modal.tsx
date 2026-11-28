import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import OptionActionCard from '@/components/ui/option-action-card';
import { Image, ImageSource } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import React from 'react';
import { DimensionValue, Pressable, ScrollView, Text, View } from 'react-native';

export type RecentRecipient = {
    id: string;
    name: string;
    channel: string;
    initials: string;
    avatarBgColor: string;
    avatarTextColor?: string;
    avatar?: ImageSource;
};

export const DEFAULT_RECENT_RECIPIENTS: RecentRecipient[] = [
    {
        id: 'chinedu',
        name: 'Chinedu',
        channel: 'SPIKE',
        initials: 'CH',
        avatarBgColor: '#E5E7EB',
        avatarTextColor: '#18181B',
        avatar: require('@/assets/images/home/avatar-zara.svg'),
    },
    {
        id: 'tomi',
        name: 'Tomi',
        channel: 'GTBank',
        initials: 'TO',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
    {
        id: 'zainab',
        name: 'Zainab',
        channel: 'Access',
        initials: 'ZJ',
        avatarBgColor: '#C4B5FD',
        avatarTextColor: '#18181B',
    },
    {
        id: 'emeka',
        name: 'Emeka',
        channel: 'UBA',
        initials: 'EM',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
    {
        id: 'fatima',
        name: 'Fatima',
        channel: 'SPIKE',
        initials: 'FA',
        avatarBgColor: '#FED7AA',
        avatarTextColor: '#7C2D12',
    },
];

type IProps = {
    height?: DimensionValue;
    visible: boolean;
    onClose: () => void;
    recipients?: RecentRecipient[];
    onPressRecentRecipients?: () => void;
    onSelectRecipient?: (recipient: RecentRecipient) => void;
    onSelectBankTransfer?: () => void;
    onSelectSpikeTag?: () => void;
};

const TransferMoneyModal = ({
    height,
    visible,
    onClose,
    recipients = DEFAULT_RECENT_RECIPIENTS,
    onPressRecentRecipients,
    onSelectRecipient,
    onSelectBankTransfer,
    onSelectSpikeTag,
}: IProps) => {
    const handleOptionPress = (callback?: () => void) => {
        onClose();
        callback?.();
    };

    return (
        <CustomBottomSheet
            height={height}
            maxHeight="88%"
            visible={visible}
            onClose={onClose}
            scrollable
            style={{ backgroundColor: '#F5F5F7' }}
        >
            {/* Header */}
            <View className="mt-2">
                <Text className="font-figtree-bold text-[28px] leading-8 tracking-[-0.5px] text-text-black">
                    Transfer money
                </Text>
                <Text className="font-inter-regular text-sm leading-5 text-text-body mt-1.5">
                    Choose how you&apos;d like to send money.
                </Text>
            </View>

            {/* Recent Recipients */}
            {recipients.length > 0 ? (
                <View className="mt-5">
                    <Pressable
                        onPress={() => handleOptionPress(onPressRecentRecipients)}
                        accessibilityRole="button"
                        accessibilityLabel="Recent recipients"
                        className="flex-row items-center gap-1.5 self-start active:opacity-70"
                    >
                        <SymbolView
                            name={{
                                ios: 'person.circle',
                                android: 'account_circle',
                                web: 'account_circle',
                            }}
                            size={18}
                            weight="regular"
                            tintColor="#6E6E73"
                        />
                        <Text className="font-inter-medium text-sm text-text-body">
                            Recent recipients
                        </Text>
                        <SymbolView
                            name={{
                                ios: 'chevron.right',
                                android: 'chevron_right',
                                web: 'chevron_right',
                            }}
                            size={12}
                            weight="semibold"
                            tintColor="#6E6E73"
                        />
                    </Pressable>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 16, paddingTop: 14, paddingBottom: 4 }}
                    >
                        {recipients.map((recipient) => (
                            <Pressable
                                key={recipient.id}
                                onPress={() =>
                                    handleOptionPress(() => onSelectRecipient?.(recipient))
                                }
                                accessibilityRole="button"
                                accessibilityLabel={`Send money to ${recipient.name}`}
                                className="items-center w-[64px] active:opacity-75"
                            >
                                <View
                                    className="w-[60px] h-[60px] rounded-full items-center justify-center overflow-hidden"
                                    style={{ backgroundColor: recipient.avatarBgColor }}
                                >
                                    {recipient.avatar ? (
                                        <Image
                                            source={recipient.avatar}
                                            contentFit="cover"
                                            style={{ width: 60, height: 60 }}
                                        />
                                    ) : (
                                        <Text
                                            className="font-figtree-semibold text-[22px]"
                                            style={{
                                                color: recipient.avatarTextColor ?? '#18181B',
                                            }}
                                        >
                                            {recipient.initials}
                                        </Text>
                                    )}
                                </View>
                                <Text
                                    numberOfLines={1}
                                    className="font-inter-medium text-[13px] leading-4 text-text-black mt-2 text-center"
                                >
                                    {recipient.name}
                                </Text>
                                <Text
                                    numberOfLines={1}
                                    className="font-inter-regular text-[11px] leading-4 text-text-body mt-0.5 text-center"
                                >
                                    {recipient.channel}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>
            ) : null}

            {/* Transfer Method Options */}
            <View className="mt-5 gap-3">
                <OptionActionCard
                    title="Bank transfer"
                    description="Send directly to any bank account."
                    iconBgColor="#93E2FF"
                    symbolName={{
                        ios: 'building.columns.fill',
                        android: 'account_balance',
                        web: 'account_balance',
                    }}
                    onPress={() => handleOptionPress(onSelectBankTransfer)}
                />

                <OptionActionCard
                    title="SPIKE tag"
                    description="Send money to another SPIKE user."
                    iconBgColor="#38F138"
                    symbolName={{
                        ios: 'at',
                        android: 'alternate_email',
                        web: 'alternate_email',
                    }}
                    onPress={() => handleOptionPress(onSelectSpikeTag)}
                />
            </View>
        </CustomBottomSheet>
    );
};

export default TransferMoneyModal;
