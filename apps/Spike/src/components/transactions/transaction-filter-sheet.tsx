import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export const TRANSACTION_TYPE_OPTIONS = [
    { key: 'all', label: 'All' },
    { key: 'deposit', label: 'Deposit' },
    { key: 'transfer_out', label: 'Transfer out' },
    { key: 'tags', label: 'Tags' },
    { key: 'request', label: 'Request' },
    { key: 'airtime', label: 'Airtime' },
    { key: 'everyday_wallet', label: 'Everyday wallet' },
    { key: 'data', label: 'Data' },
    { key: 'savings', label: 'Savings' },
    { key: 'withdrawals', label: 'Withdrawals' },
] as const;

export const TRANSACTION_STATUS_OPTIONS = [
    { key: 'all', label: 'All' },
    { key: 'completed', label: 'Completed' },
    { key: 'processing', label: 'Processing' },
    { key: 'failed', label: 'Failed' },
    { key: 'reversed', label: 'Reversed' },
] as const;

export const TRANSACTION_CATEGORY_OPTIONS = [
    { key: 'food_dining', label: 'Food & Dining' },
    { key: 'groceries', label: 'Groceries' },
    { key: 'transport', label: 'Transport' },
    { key: 'airtime_data', label: 'Airtime & Data' },
    { key: 'bills_utilities', label: 'Bills & Utilities' },
] as const;

export type TransactionTypeFilter = (typeof TRANSACTION_TYPE_OPTIONS)[number]['key'];
export type TransactionStatusFilter = (typeof TRANSACTION_STATUS_OPTIONS)[number]['key'];
export type TransactionCategoryFilter = (typeof TRANSACTION_CATEGORY_OPTIONS)[number]['key'];

export interface TransactionFilterState {
    types: TransactionTypeFilter[];
    statuses: TransactionStatusFilter[];
    startDate: string;
    endDate: string;
    minAmount: string;
    maxAmount: string;
    categories: TransactionCategoryFilter[];
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilterState = {
    types: ['all'],
    statuses: ['all'],
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
    categories: [],
};

export function hasActiveTransactionFilters(filters: TransactionFilterState): boolean {
    const hasCustomType = !(filters.types.length === 1 && filters.types[0] === 'all');
    const hasCustomStatus = !(filters.statuses.length === 1 && filters.statuses[0] === 'all');
    return (
        hasCustomType ||
        hasCustomStatus ||
        filters.startDate.trim().length > 0 ||
        filters.endDate.trim().length > 0 ||
        filters.minAmount.trim().length > 0 ||
        filters.maxAmount.trim().length > 0 ||
        filters.categories.length > 0
    );
}

/** Formats numeric input into `DD / MM / YYYY` as the user types. */
function formatDateInput(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
    return `${digits.slice(0, 2)} / ${digits.slice(2, 4)} / ${digits.slice(4)}`;
}

/** Sanitizes numeric amount input allowing digits and a single decimal point. */
function sanitizeAmountInput(value: string): string {
    const cleaned = value.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length <= 1) return cleaned;
    return `${parts[0]}.${parts.slice(1).join('')}`;
}

interface FilterChipProps {
    label: string;
    selected: boolean;
    onPress: () => void;
}

function FilterChip({ label, selected, onPress }: FilterChipProps) {
    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={`px-4 py-2 rounded-full border active:opacity-80 ${selected
                ? 'bg-[#EEF9EE] border-[#249824]'
                : 'bg-input-background border-transparent'
                }`}
        >
            <Text
                className={`font-figtree-medium text-[13px] ${selected ? 'text-[#249824]' : 'text-text-black'
                    }`}
            >
                {label}
            </Text>
        </Pressable>
    );
}

export interface TransactionFilterSheetProps {
    visible: boolean;
    filters: TransactionFilterState;
    onClose: () => void;
    onApply: (filters: TransactionFilterState) => void;
}

export default function TransactionFilterSheet({
    visible,
    filters,
    onClose,
    onApply,
}: TransactionFilterSheetProps) {
    const [draft, setDraft] = useState<TransactionFilterState>(filters);

    useEffect(() => {
        if (visible) {
            setDraft(filters);
        }
    }, [filters, visible]);

    const toggleAllGroupOption = <T extends string>(
        current: T[],
        key: T,
        allKey: T,
    ): T[] => {
        if (key === allKey) {
            return [allKey];
        }
        const withoutAll = current.filter((item) => item !== allKey);
        const next = withoutAll.includes(key)
            ? withoutAll.filter((item) => item !== key)
            : [...withoutAll, key];
        return next.length > 0 ? next : [allKey];
    };

    const handleToggleType = (key: TransactionTypeFilter) => {
        setDraft((prev) => ({
            ...prev,
            types: toggleAllGroupOption(prev.types, key, 'all'),
        }));
    };

    const handleToggleStatus = (key: TransactionStatusFilter) => {
        setDraft((prev) => ({
            ...prev,
            statuses: toggleAllGroupOption(prev.statuses, key, 'all'),
        }));
    };

    const handleToggleCategory = (key: TransactionCategoryFilter) => {
        setDraft((prev) => {
            const exists = prev.categories.includes(key);
            return {
                ...prev,
                categories: exists
                    ? prev.categories.filter((c) => c !== key)
                    : [...prev.categories, key],
            };
        });
    };

    const handleReset = () => {
        setDraft(DEFAULT_TRANSACTION_FILTERS);
    };

    const handleApply = () => {
        onApply(draft);
        onClose();
    };

    return (
        <CustomBottomSheet
            visible={visible}
            onClose={onClose}
            title="Filter transaction"
            maxHeight="90%"
            scrollable
        >
            <View className="gap-5 pt-2">
                {/* Types */}
                <View className="gap-2.5">
                    <Text className="font-figtree-bold text-[15px] text-text-black">
                        Types
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                        {TRANSACTION_TYPE_OPTIONS.map((option) => (
                            <FilterChip
                                key={option.key}
                                label={option.label}
                                selected={draft.types.includes(option.key)}
                                onPress={() => handleToggleType(option.key)}
                            />
                        ))}
                    </View>
                </View>

                {/* Status */}
                <View className="gap-2.5">
                    <Text className="font-figtree-bold text-[15px] text-text-black">
                        Status
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                        {TRANSACTION_STATUS_OPTIONS.map((option) => (
                            <FilterChip
                                key={option.key}
                                label={option.label}
                                selected={draft.statuses.includes(option.key)}
                                onPress={() => handleToggleStatus(option.key)}
                            />
                        ))}
                    </View>
                </View>

                {/* Time range */}
                <View className="gap-2.5">
                    <Text className="font-figtree-bold text-[15px] text-text-black">
                        Time range
                    </Text>
                    <View className="flex-row items-center gap-2.5">
                        <View className="flex-1 h-12 rounded-2xl bg-input-background px-3.5 justify-center">
                            <TextInput
                                value={draft.startDate}
                                onChangeText={(text) =>
                                    setDraft((prev) => ({
                                        ...prev,
                                        startDate: formatDateInput(text),
                                    }))
                                }
                                placeholder="DD / MM / YYYY"
                                placeholderTextColor="#71717A"
                                keyboardType="number-pad"
                                maxLength={14}
                                className="font-inter-regular text-[14px] text-text-black"
                            />
                        </View>

                        <View className="w-3.5 h-[1.5px] bg-text-black rounded-full" />

                        <View className="flex-1 h-12 rounded-2xl bg-input-background px-3.5 justify-center">
                            <TextInput
                                value={draft.endDate}
                                onChangeText={(text) =>
                                    setDraft((prev) => ({
                                        ...prev,
                                        endDate: formatDateInput(text),
                                    }))
                                }
                                placeholder="DD / MM / YYYY"
                                placeholderTextColor="#71717A"
                                keyboardType="number-pad"
                                maxLength={14}
                                className="font-inter-regular text-[14px] text-text-black"
                            />
                        </View>
                    </View>
                </View>

                {/* Amount */}
                <View className="gap-2.5">
                    <Text className="font-figtree-bold text-[15px] text-text-black">
                        Amount
                    </Text>
                    <View className="flex-row items-center gap-2.5">
                        <View className="flex-1 h-12 rounded-2xl bg-input-background px-3.5 justify-center">
                            <TextInput
                                value={draft.minAmount}
                                onChangeText={(text) =>
                                    setDraft((prev) => ({
                                        ...prev,
                                        minAmount: sanitizeAmountInput(text),
                                    }))
                                }
                                placeholder="Min amount"
                                placeholderTextColor="#71717A"
                                keyboardType="decimal-pad"
                                className="font-inter-regular text-[14px] text-text-black"
                            />
                        </View>

                        <View className="w-3.5 h-[1.5px] bg-text-black rounded-full" />

                        <View className="flex-1 h-12 rounded-2xl bg-input-background px-3.5 justify-center">
                            <TextInput
                                value={draft.maxAmount}
                                onChangeText={(text) =>
                                    setDraft((prev) => ({
                                        ...prev,
                                        maxAmount: sanitizeAmountInput(text),
                                    }))
                                }
                                placeholder="Max amount"
                                placeholderTextColor="#71717A"
                                keyboardType="decimal-pad"
                                className="font-inter-regular text-[14px] text-text-black"
                            />
                        </View>
                    </View>
                </View>

                {/* Category */}
                <View className="gap-2.5">
                    <Text className="font-figtree-bold text-[15px] text-text-black">
                        Category
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                        {TRANSACTION_CATEGORY_OPTIONS.map((option) => (
                            <FilterChip
                                key={option.key}
                                label={option.label}
                                selected={draft.categories.includes(option.key)}
                                onPress={() => handleToggleCategory(option.key)}
                            />
                        ))}
                    </View>
                </View>

                {/* Footer Actions */}
                <View className="flex-row items-center gap-3 pt-2">
                    <Pressable
                        onPress={handleReset}
                        accessibilityRole="button"
                        accessibilityLabel="Reset filters"
                        className="flex-1 h-[50px] rounded-full bg-error items-center justify-center active:opacity-85"
                    >
                        <Text className="font-figtree-bold text-[15px] text-white">
                            Reset
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={handleApply}
                        accessibilityRole="button"
                        accessibilityLabel="Apply filters"
                        className="flex-1 h-[50px] rounded-full bg-primary items-center justify-center active:opacity-85"
                    >
                        <Text className="font-figtree-bold text-[15px] text-white">
                            Apply
                        </Text>
                    </Pressable>
                </View>
            </View>
        </CustomBottomSheet>
    );
}
