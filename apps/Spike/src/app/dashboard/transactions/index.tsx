import type {
    HomeTransaction,
    TransactionKind,
    TransactionStatus,
} from '@/components/home/TransactionsSection';
import TransactionFilterSheet, {
    DEFAULT_TRANSACTION_FILTERS,
    hasActiveTransactionFilters,
    type TransactionCategoryFilter,
    type TransactionFilterState,
    type TransactionStatusFilter,
    type TransactionTypeFilter,
} from '@/components/transactions/transaction-filter-sheet';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Image } from 'expo-image';
import { type Href, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SectionList,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'react-native-toastify-expo';

interface DetailedTransaction extends HomeTransaction {
    filterType: Exclude<TransactionTypeFilter, 'all'>;
    filterStatus: Exclude<TransactionStatusFilter, 'all'>;
    category?: TransactionCategoryFilter;
    amountValue: number;
    dateISO: string;
}

interface TransactionSection {
    title: string;
    data: DetailedTransaction[];
}

const TRANSACTION_SECTIONS: TransactionSection[] = [
    {
        title: 'TODAY',
        data: [
            {
                id: 'tx-today-1',
                kind: 'savings',
                title: 'Savings',
                subtitle: 'To Emergency funds',
                amount: '−₦15,000.00',
                amountValue: 15000,
                isCredit: false,
                status: 'success',
                filterType: 'savings',
                filterStatus: 'completed',
                dateISO: '2026-11-28',
            },
            {
                id: 'tx-today-2',
                kind: 'deposit',
                title: 'Deposit',
                subtitle: 'From Emeka A.',
                amount: '+₦50,000.00',
                amountValue: 50000,
                isCredit: true,
                status: 'success',
                filterType: 'deposit',
                filterStatus: 'completed',
                dateISO: '2026-11-28',
            },
            {
                id: 'tx-today-3',
                kind: 'transfer',
                title: 'Transfer',
                subtitle: 'To Aisha L.',
                amount: '−₦12,000.00',
                amountValue: 12000,
                isCredit: false,
                status: 'failed',
                filterType: 'transfer_out',
                filterStatus: 'failed',
                category: 'food_dining',
                dateISO: '2026-11-28',
            },
        ],
    },
    {
        title: 'YESTERDAY',
        data: [
            {
                id: 'tx-yest-1',
                kind: 'electricity',
                title: 'Electricity',
                subtitle: 'From IKED',
                amount: '−₦12,000.00',
                amountValue: 12000,
                isCredit: false,
                status: 'success',
                filterType: 'everyday_wallet',
                filterStatus: 'completed',
                category: 'bills_utilities',
                dateISO: '2026-11-27',
            },
            {
                id: 'tx-yest-2',
                kind: 'electricity',
                title: 'Electricity',
                subtitle: 'From IKED',
                amount: '−₦12,000.00',
                amountValue: 12000,
                isCredit: false,
                status: 'success',
                filterType: 'everyday_wallet',
                filterStatus: 'completed',
                category: 'bills_utilities',
                dateISO: '2026-11-27',
            },
            {
                id: 'tx-yest-3',
                kind: 'deposit',
                title: 'Deposit',
                subtitle: 'From Azeez T.',
                amount: '+₦150,000.00',
                amountValue: 150000,
                isCredit: true,
                status: 'success',
                filterType: 'deposit',
                filterStatus: 'completed',
                dateISO: '2026-11-27',
            },
        ],
    },
    {
        title: '18 NOV',
        data: [
            {
                id: 'tx-18nov-1',
                kind: 'transfer',
                title: 'Transfer',
                subtitle: 'To Kabir S.',
                amount: '−₦12,000.00',
                amountValue: 12000,
                isCredit: false,
                status: 'success',
                filterType: 'transfer_out',
                filterStatus: 'completed',
                category: 'transport',
                dateISO: '2026-11-18',
            },
        ],
    },
];

/** Parses a `DD / MM / YYYY` string into a comparable `YYYY-MM-DD` string, or null if incomplete/invalid. */
function parseFilterDateToISO(input: string): string | null {
    const digits = input.replace(/\D/g, '');
    if (digits.length !== 8) return null;
    const day = Number(digits.slice(0, 2));
    const month = Number(digits.slice(2, 4));
    const year = Number(digits.slice(4, 8));
    if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) {
        return null;
    }
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function TransactionIcon({
    kind,
    status,
}: {
    kind: TransactionKind;
    status: TransactionStatus;
}) {
    const isFailed = status === 'failed';

    return (
        <View className="w-11 h-11 rounded-full bg-[#EBEBEB] items-center justify-center relative">
            {kind === 'savings' && (
                <Image
                    source={require('@/assets/images/home/icon-savings.svg')}
                    contentFit="contain"
                    style={{ width: 20, height: 20 }}
                />
            )}
            {kind === 'deposit' && (
                <Image
                    source={require('@/assets/images/home/icon-arrow-downward.svg')}
                    contentFit="contain"
                    style={{ width: 20, height: 20 }}
                />
            )}
            {kind === 'transfer' && (
                <Image
                    source={require('@/assets/images/home/icon-arrow-upward.svg')}
                    contentFit="contain"
                    style={{ width: 20, height: 20 }}
                />
            )}
            {kind === 'electricity' && (
                <Image
                    source={require('@/assets/images/home/tx-iked.png')}
                    contentFit="contain"
                    style={{ width: 24, height: 28 }}
                />
            )}

            <View
                className={`absolute -right-0.5 -bottom-0.5 w-5 h-5 rounded-full border-[1.25px] border-[#EBEBEB] items-center justify-center ${
                    isFailed ? 'bg-error' : 'bg-[#2DB42D]'
                }`}
            >
                <Image
                    source={
                        isFailed
                            ? require('@/assets/images/home/icon-xmark.svg')
                            : require('@/assets/images/home/icon-check.svg')
                    }
                    contentFit="contain"
                    style={{ width: 11, height: 11 }}
                />
            </View>
        </View>
    );
}

export default function TransactionsOverviewScreen() {
    const insets = useSafeAreaInsets();
    const useGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

    const [searchQuery, setSearchQuery] = useState('');
    const [filterSheetVisible, setFilterSheetVisible] = useState(false);
    const [filters, setFilters] = useState<TransactionFilterState>(
        DEFAULT_TRANSACTION_FILTERS,
    );

    const filtersActive = useMemo(
        () => hasActiveTransactionFilters(filters),
        [filters],
    );

    const filteredSections = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const hasTypeFilter = !filters.types.includes('all');
        const hasStatusFilter = !filters.statuses.includes('all');
        const hasCategoryFilter = filters.categories.length > 0;
        const startISO = parseFilterDateToISO(filters.startDate);
        const endISO = parseFilterDateToISO(filters.endDate);
        const minAmt = filters.minAmount.trim()
            ? Number(filters.minAmount)
            : null;
        const maxAmt = filters.maxAmount.trim()
            ? Number(filters.maxAmount)
            : null;

        return TRANSACTION_SECTIONS.map((section) => {
            const filtered = section.data.filter((tx) => {
                if (hasTypeFilter && !filters.types.includes(tx.filterType)) {
                    return false;
                }
                if (
                    hasStatusFilter &&
                    !filters.statuses.includes(tx.filterStatus)
                ) {
                    return false;
                }
                if (
                    hasCategoryFilter &&
                    (!tx.category || !filters.categories.includes(tx.category))
                ) {
                    return false;
                }
                if (startISO && tx.dateISO < startISO) {
                    return false;
                }
                if (endISO && tx.dateISO > endISO) {
                    return false;
                }
                if (minAmt !== null && !Number.isNaN(minAmt) && tx.amountValue < minAmt) {
                    return false;
                }
                if (maxAmt !== null && !Number.isNaN(maxAmt) && tx.amountValue > maxAmt) {
                    return false;
                }

                if (!q) return true;
                return (
                    tx.title.toLowerCase().includes(q) ||
                    tx.subtitle.toLowerCase().includes(q) ||
                    tx.amount.toLowerCase().includes(q)
                );
            });

            return { ...section, data: filtered };
        }).filter((section) => section.data.length > 0);
    }, [filters, searchQuery]);

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/dashboard/home');
        }
    };

    return (
        <View
            className="flex-1 bg-white"
            style={{ paddingTop: Math.max(insets.top, 12) }}
        >
            {/* Header Bar */}
            <View className="px-5 pt-2 pb-3 flex-row items-center justify-between bg-white">
                <Pressable
                    onPress={handleBack}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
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
                    Transactions
                </Text>

                <View className="w-11" />
            </View>

            {/* Filter / Analyse / Download Action Row */}
            <View className="px-5 pt-2 pb-4 flex-row items-center justify-between bg-white">
                <Pressable
                    onPress={() => setFilterSheetVisible(true)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel="Filter transactions"
                    className={`w-10 h-10 rounded-full items-center justify-center active:opacity-75 ${
                        filtersActive || filterSheetVisible
                            ? 'bg-primary'
                            : 'bg-[#EBEBEC]'
                    }`}
                >
                    <SymbolView
                        name={{
                            ios: 'line.3.horizontal.decrease',
                            android: 'filter_list',
                            web: 'filter_list',
                        }}
                        size={16}
                        weight="medium"
                        tintColor={
                            filtersActive || filterSheetVisible
                                ? '#FFFFFF'
                                : '#18181B'
                        }
                    />
                </Pressable>

                <View className="flex-row items-center gap-2.5">
                    <Pressable
                        onPress={() => router.push('/dashboard/transactions/analytics' as Href)}
                        accessibilityRole="button"
                        className="h-10 px-4 rounded-full bg-[#EBEBEC] flex-row items-center gap-1.5 active:opacity-75"
                    >
                        <SymbolView
                            name={{
                                ios: 'chart.pie',
                                android: 'pie_chart',
                                web: 'pie_chart',
                            }}
                            size={15}
                            weight="medium"
                            tintColor="#18181B"
                        />
                        <Text className="font-figtree-medium text-sm text-text-black">
                            Analyse
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => toast.info('Statement download coming soon')}
                        accessibilityRole="button"
                        className="h-10 px-4 rounded-full bg-[#EBEBEC] flex-row items-center gap-1.5 active:opacity-75"
                    >
                        <SymbolView
                            name={{
                                ios: 'arrow.down.doc',
                                android: 'download',
                                web: 'download',
                            }}
                            size={15}
                            weight="medium"
                            tintColor="#18181B"
                        />
                        <Text className="font-figtree-medium text-sm text-text-black">
                            Download
                        </Text>
                    </Pressable>
                </View>
            </View>

            {/* Grouped Transactions List */}
            <SectionList
                sections={filteredSections}
                keyExtractor={(item) => item.id}
                stickySectionHeadersEnabled={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                    paddingBottom: Math.max(insets.bottom, 16) + 96,
                    flexGrow: 1,
                }}
                renderSectionHeader={({ section }) => (
                    <View className="w-full bg-[#F4F4F5] px-5 py-2.5">
                        <Text className="font-inter-medium text-xs tracking-[0.6px] text-text-body uppercase">
                            {section.title}
                        </Text>
                    </View>
                )}
                renderItem={({ item, index, section }) => (
                    <View className="bg-white">
                        <Pressable
                            onPress={() =>
                                router.push({
                                    pathname: '/dashboard/transactions/[id]',
                                    params: {
                                        id: item.id,
                                        title: item.title,
                                        subtitle: item.subtitle,
                                        amount: item.amount,
                                        isCredit: String(item.isCredit),
                                        status: item.status,
                                        kind: item.kind,
                                        category: item.category ?? '',
                                        dateLabel:
                                            section.title === 'TODAY'
                                                ? 'Today'
                                                : section.title === 'YESTERDAY'
                                                  ? 'Yesterday'
                                                  : section.title,
                                    },
                                })
                            }
                            accessibilityRole="button"
                            accessibilityLabel={`${item.title} ${item.subtitle} ${item.amount}`}
                            className="px-5 py-4 flex-row items-center justify-between gap-3 active:opacity-75"
                        >
                            <View className="flex-row items-center gap-3 flex-1">
                                <TransactionIcon
                                    kind={item.kind}
                                    status={item.status}
                                />
                                <View className="flex-1">
                                    <Text
                                        numberOfLines={1}
                                        className="font-figtree-bold text-base leading-6 text-text-black"
                                    >
                                        {item.title}
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        className="font-inter-regular text-sm leading-5 text-text-body"
                                    >
                                        {item.subtitle}
                                    </Text>
                                </View>
                            </View>

                            <Text
                                numberOfLines={1}
                                className="font-figtree-bold text-base leading-6 text-right"
                                style={{
                                    color: item.isCredit ? '#249824' : '#18181B',
                                }}
                            >
                                {item.amount}
                            </Text>
                        </Pressable>

                        {index < section.data.length - 1 ? (
                            <View className="h-[1px] bg-[#E5E5E5] ml-[76px] mr-5" />
                        ) : null}
                    </View>
                )}
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20 px-6 gap-3">
                        <Image
                            source={require('@/assets/images/home/icon-bill-list.svg')}
                            contentFit="contain"
                            style={{ width: 28, height: 28 }}
                        />
                        <Text className="font-inter-regular text-base text-text-body text-center">
                            No matching transactions found
                        </Text>
                    </View>
                }
            />

            {/* Floating Frosted Bottom Search Pill */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'position' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
                pointerEvents="box-none"
                style={{
                    position: 'absolute',
                    left: 20,
                    right: 20,
                    bottom: Math.max(insets.bottom, 16) + 8,
                }}
            >
                <View
                    className="w-full h-12 rounded-full overflow-hidden flex-row items-center px-4 gap-2.5"
                    style={{
                        backgroundColor: useGlass
                            ? 'rgba(235, 235, 236, 0.72)'
                            : 'rgba(235, 235, 236, 0.96)',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.1,
                        shadowRadius: 12,
                        elevation: 6,
                    }}
                >
                    {useGlass ? (
                        <GlassView
                            glassEffectStyle="regular"
                            isInteractive
                            pointerEvents="none"
                            style={StyleSheet.absoluteFill}
                        />
                    ) : null}

                    <SymbolView
                        name={{
                            ios: 'magnifyingglass',
                            android: 'search',
                            web: 'search',
                        }}
                        size={18}
                        weight="medium"
                        tintColor="#71717A"
                    />

                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search"
                        placeholderTextColor="#71717A"
                        returnKeyType="search"
                        className="flex-1 font-inter-regular text-base text-text-black"
                    />

                    {searchQuery.length > 0 ? (
                        <Pressable
                            onPress={() => setSearchQuery('')}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Clear search"
                        >
                            <SymbolView
                                name={{
                                    ios: 'xmark.circle.fill',
                                    android: 'cancel',
                                    web: 'cancel',
                                }}
                                size={18}
                                tintColor="#71717A"
                            />
                        </Pressable>
                    ) : null}
                </View>
            </KeyboardAvoidingView>

            <TransactionFilterSheet
                visible={filterSheetVisible}
                filters={filters}
                onClose={() => setFilterSheetVisible(false)}
                onApply={setFilters}
            />
        </View>
    );
}
