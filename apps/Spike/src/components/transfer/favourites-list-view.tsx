import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RecipientAvatar } from './recipient-avatar';
import {
    getBankByCode,
    maskAccountNumber,
    TransferRecipient,
} from './transfer-data';

type FavouritesListViewProps = {
    mode: 'bank' | 'spike-tag';
    favourites: TransferRecipient[];
    onBack: () => void;
    onSelectRecipient: (recipient: TransferRecipient) => void;
    onRemoveFavourite: (id: string) => void;
};

export default function FavouritesListView({
    mode,
    favourites,
    onBack,
    onSelectRecipient,
    onRemoveFavourite,
}: FavouritesListViewProps) {
    const insets = useSafeAreaInsets();
    const [searchQuery, setSearchQuery] = useState('');
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const filteredFavourites = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return favourites;
        return favourites.filter((item) => {
            const bankName =
                item.bankLabel ?? getBankByCode(item.bankCode)?.name ?? '';
            return (
                item.fullName.toLowerCase().includes(q) ||
                item.accountNumber.includes(q) ||
                bankName.toLowerCase().includes(q) ||
                (item.spikeTag?.toLowerCase().includes(q) ?? false)
            );
        });
    }, [favourites, searchQuery]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            className="flex-1 bg-white"
            style={{
                paddingTop: Math.max(insets.top, 16) + 8,
                paddingBottom: Math.max(insets.bottom, 16),
            }}
        >
            {/* Header */}
            <View className="px-5 pb-3 flex-row items-center justify-between">
                <Pressable
                    onPress={onBack}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Back"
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
                            ios: 'arrow.left',
                            android: 'arrow_back',
                            web: 'arrow_back',
                        }}
                        size={18}
                        weight="medium"
                        tintColor="#18181B"
                    />
                </Pressable>

                <Text className="font-figtree-bold text-[17px] text-text-black">
                    Favourites
                </Text>

                <View className="w-11" />
            </View>

            {/* List */}
            <ScrollView
                className="flex-1"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 8,
                    paddingBottom: 24,
                }}
            >
                {filteredFavourites.length === 0 ? (
                    <View className="py-16 items-center">
                        <Text className="font-inter-regular text-sm text-text-body">
                            No favourite recipients found.
                        </Text>
                    </View>
                ) : (
                    filteredFavourites.map((item, idx) => {
                        const bankName =
                            item.bankLabel ??
                            getBankByCode(item.bankCode)?.name ??
                            'Bank';
                        const subtitle =
                            mode === 'spike-tag' && item.spikeTag
                                ? `@${item.spikeTag}`
                                : `${maskAccountNumber(item.accountNumber)}, ${bankName}`;
                        const isMenuOpen = openMenuId === item.id;
                        const isLast = idx === filteredFavourites.length - 1;

                        return (
                            <View
                                key={item.id}
                                className={`relative ${isMenuOpen ? 'z-30' : 'z-0'}`}
                            >
                                <Pressable
                                    onPress={() => {
                                        if (openMenuId) {
                                            setOpenMenuId(null);
                                            return;
                                        }
                                        onSelectRecipient(item);
                                    }}
                                    className={`flex-row items-center gap-3.5 py-4 active:opacity-75 ${
                                        isLast ? '' : 'border-b border-[#ECECEE]'
                                    }`}
                                >
                                    <RecipientAvatar
                                        initials={item.initials}
                                        bgColor={item.avatarBgColor}
                                        textColor={item.avatarTextColor}
                                        avatar={item.avatar}
                                        size={48}
                                    />

                                    <View className="flex-1">
                                        <Text className="font-inter-medium text-[15px] text-text-black">
                                            {item.fullName}
                                        </Text>
                                        <Text className="font-inter-regular text-[14px] text-text-body mt-0.5">
                                            {subtitle}
                                        </Text>
                                    </View>

                                    <Pressable
                                        onPress={() =>
                                            setOpenMenuId((prev) =>
                                                prev === item.id ? null : item.id,
                                            )
                                        }
                                        hitSlop={10}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Options for ${item.fullName}`}
                                        className="w-9 h-9 items-center justify-center rounded-full active:bg-[#F5F5F7]"
                                    >
                                        <SymbolView
                                            name={{
                                                ios: 'ellipsis',
                                                android: 'more_horiz',
                                                web: 'more_horiz',
                                            }}
                                            size={18}
                                            tintColor="#18181B"
                                        />
                                    </Pressable>
                                </Pressable>

                                {/* Floating Remove Popover */}
                                {isMenuOpen ? (
                                    <View
                                        className="absolute right-0 top-[46px] bg-white rounded-full px-5 py-3 z-40 border border-[#F0F0F2] min-w-[164px]"
                                        style={{
                                            shadowColor: '#000',
                                            shadowOffset: { width: 0, height: 8 },
                                            shadowOpacity: 0.12,
                                            shadowRadius: 18,
                                            elevation: 8,
                                        }}
                                    >
                                        <Pressable
                                            onPress={() => {
                                                setOpenMenuId(null);
                                                onRemoveFavourite(item.id);
                                            }}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Remove ${item.fullName}`}
                                            className="flex-row items-center gap-2.5 active:opacity-70"
                                        >
                                            <SymbolView
                                                name={{
                                                    ios: 'xmark',
                                                    android: 'close',
                                                    web: 'close',
                                                }}
                                                size={14}
                                                weight="medium"
                                                tintColor="#EF4444"
                                            />
                                            <Text className="font-inter-medium text-[15px] text-[#EF4444]">
                                                Remove
                                            </Text>
                                        </Pressable>
                                    </View>
                                ) : null}
                            </View>
                        );
                    })
                )}
            </ScrollView>

            {/* Bottom Search Bar */}
            <View className="px-5 pt-2 pb-1">
                <View className="flex-row items-center gap-2.5 bg-[#EDEDEF] rounded-full px-4 h-[46px]">
                    <SymbolView
                        name={{
                            ios: 'magnifyingglass',
                            android: 'search',
                            web: 'search',
                        }}
                        size={17}
                        tintColor="#6E6E73"
                    />
                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search"
                        placeholderTextColor="#6E6E73"
                        returnKeyType="search"
                        className="flex-1 font-inter-regular text-[15px] text-text-black p-0"
                    />
                    {searchQuery.length > 0 ? (
                        <Pressable
                            onPress={() => setSearchQuery('')}
                            hitSlop={8}
                        >
                            <SymbolView
                                name={{
                                    ios: 'xmark.circle.fill',
                                    android: 'cancel',
                                    web: 'cancel',
                                }}
                                size={17}
                                tintColor="#9CA3AF"
                            />
                        </Pressable>
                    ) : null}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
