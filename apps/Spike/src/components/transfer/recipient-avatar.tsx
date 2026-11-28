import { Image, ImageSource } from 'expo-image';
import React from 'react';
import { Text, View } from 'react-native';
import { BankOption } from './transfer-data';

type BankBadgeProps = {
    bank?: BankOption;
    size?: number;
    bordered?: boolean;
};

export function BankBadge({
    bank,
    size = 24,
    bordered = false,
}: BankBadgeProps) {
    if (!bank) return null;

    const fontSize =
        bank.shortLabel.length >= 3
            ? Math.max(7, Math.round(size * 0.28))
            : bank.shortLabel.length === 2
              ? Math.max(8, Math.round(size * 0.34))
              : Math.max(10, Math.round(size * 0.44));

    return (
        <View
            className={`rounded-full items-center justify-center ${
                bordered ? 'border-2 border-white' : ''
            }`}
            style={{
                width: size,
                height: size,
                backgroundColor: bank.bgColor,
            }}
        >
            <Text
                className="font-figtree-bold"
                style={{
                    color: bank.textColor,
                    fontSize,
                    lineHeight: fontSize + 2,
                }}
            >
                {bank.shortLabel}
            </Text>
        </View>
    );
}

type RecipientAvatarProps = {
    initials: string;
    bgColor?: string;
    textColor?: string;
    avatar?: ImageSource;
    bank?: BankOption;
    size?: number;
};

export function RecipientAvatar({
    initials,
    bgColor = '#FDE68A',
    textColor = '#78350F',
    avatar,
    bank,
    size = 56,
}: RecipientAvatarProps) {
    const badgeSize = Math.max(20, Math.round(size * 0.38));
    const initialsFontSize = Math.max(14, Math.round(size * 0.36));

    return (
        <View
            className="relative"
            style={{ width: size, height: size }}
        >
            <View
                className="rounded-full items-center justify-center overflow-hidden"
                style={{
                    width: size,
                    height: size,
                    backgroundColor: bgColor,
                }}
            >
                {avatar ? (
                    <Image
                        source={avatar}
                        contentFit="cover"
                        style={{ width: size, height: size }}
                    />
                ) : (
                    <Text
                        className="font-figtree-semibold"
                        style={{
                            color: textColor,
                            fontSize: initialsFontSize,
                        }}
                    >
                        {initials}
                    </Text>
                )}
            </View>

            {bank ? (
                <View className="absolute -right-0.5 -bottom-0.5">
                    <BankBadge bank={bank} size={badgeSize} bordered />
                </View>
            ) : null}
        </View>
    );
}
