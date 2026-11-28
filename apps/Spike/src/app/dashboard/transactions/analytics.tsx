import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SpendingCategoryItem {
    id: string;
    label: string;
    amount: number;
    color: string;
}

interface MonthlyInsight {
    id: string;
    label: string;
    income: number;
    expenses: number;
    categories: SpendingCategoryItem[];
}

const MONTHLY_INSIGHTS: MonthlyInsight[] = [
    {
        id: '2026-11',
        label: 'November, 2026',
        income: 20175000.89,
        expenses: 8695200.06,
        categories: [
            { id: 'rent', label: 'Rent', amount: 1614864.0, color: '#05D576' },
            { id: 'groceries', label: 'Groceries', amount: 699774.4, color: '#44DCFF' },
            { id: 'eating-out', label: 'Eating out', amount: 484459.2, color: '#016A5D' },
            { id: 'transport', label: 'Transport', amount: 349887.2, color: '#FFB061' },
            { id: 'subscriptions', label: 'Subscriptions', amount: 188400.8, color: '#F45FB6' },
            { id: 'left', label: 'Left', amount: 968918.4, color: '#E4E4E7' },
        ],
    },
    {
        id: '2026-10',
        label: 'October, 2026',
        income: 18420500.0,
        expenses: 7412890.5,
        categories: [
            { id: 'rent', label: 'Rent', amount: 1614864.0, color: '#05D576' },
            { id: 'groceries', label: 'Groceries', amount: 612300.0, color: '#44DCFF' },
            { id: 'eating-out', label: 'Eating out', amount: 410250.5, color: '#016A5D' },
            { id: 'transport', label: 'Transport', amount: 318400.0, color: '#FFB061' },
            { id: 'subscriptions', label: 'Subscriptions', amount: 165900.0, color: '#F45FB6' },
            { id: 'left', label: 'Left', amount: 1120400.0, color: '#E4E4E7' },
        ],
    },
    {
        id: '2026-09',
        label: 'September, 2026',
        income: 16980000.25,
        expenses: 6890450.15,
        categories: [
            { id: 'rent', label: 'Rent', amount: 1614864.0, color: '#05D576' },
            { id: 'groceries', label: 'Groceries', amount: 580120.0, color: '#44DCFF' },
            { id: 'eating-out', label: 'Eating out', amount: 392800.15, color: '#016A5D' },
            { id: 'transport', label: 'Transport', amount: 295400.0, color: '#FFB061' },
            { id: 'subscriptions', label: 'Subscriptions', amount: 172000.0, color: '#F45FB6' },
            { id: 'left', label: 'Left', amount: 845300.0, color: '#E4E4E7' },
        ],
    },
];

function splitNairaParts(amount: number): { whole: string; decimal: string } {
    const fixed = amount.toFixed(2);
    const [intPart, decPart] = fixed.split('.');
    const formattedInt = Number(intPart).toLocaleString('en-NG');
    return {
        whole: `₦${formattedInt}`,
        decimal: `.${decPart}`,
    };
}

function formatNaira(amount: number): string {
    return `₦${amount.toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export default function SpendingInsightsScreen() {
    const insets = useSafeAreaInsets();
    const [selectedMonthId, setSelectedMonthId] = useState(MONTHLY_INSIGHTS[0].id);
    const [showMonthPicker, setShowMonthPicker] = useState(false);

    const activeInsight = useMemo(
        () =>
            MONTHLY_INSIGHTS.find((item) => item.id === selectedMonthId) ??
            MONTHLY_INSIGHTS[0],
        [selectedMonthId],
    );

    const incomeParts = useMemo(
        () => splitNairaParts(activeInsight.income),
        [activeInsight.income],
    );

    const expenseParts = useMemo(
        () => splitNairaParts(activeInsight.expenses),
        [activeInsight.expenses],
    );

    const totalCategoryAmount = useMemo(
        () =>
            activeInsight.categories.reduce((sum, item) => sum + item.amount, 0) || 1,
        [activeInsight.categories],
    );

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/dashboard/transactions');
        }
    };

    return (
        <View
            className="flex-1 bg-white"
            style={{ paddingTop: Math.max(insets.top, 12) }}
        >
            <ScrollView
                className="flex-1 bg-[#F5F5F7]"
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingBottom: Math.max(insets.bottom, 24),
                }}
                showsVerticalScrollIndicator={false}
            >
                {/* Top White Card Section */}
                <View className="bg-white px-5 pt-2 pb-7">
                    {/* Back Button */}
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

                    {/* Title & Subtitle */}
                    <Text className="font-figtree-bold text-[30px] leading-9 tracking-[-0.6px] text-text-black mt-5">
                        Spending insights
                    </Text>
                    <Text className="font-inter-regular text-sm leading-5 text-text-body mt-1">
                        See where your money comes from and where it goes.
                    </Text>

                    {/* Month Selector Pill */}
                    <Pressable
                        onPress={() => setShowMonthPicker(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Select month"
                        className="self-start mt-5 h-10 px-4 rounded-full bg-input-background flex-row items-center gap-2 active:opacity-75"
                    >
                        <Text className="font-figtree-medium text-sm text-text-black">
                            {activeInsight.label}
                        </Text>
                        <SymbolView
                            name={{
                                ios: 'chevron.down',
                                android: 'keyboard_arrow_down',
                                web: 'keyboard_arrow_down',
                            }}
                            size={14}
                            weight="medium"
                            tintColor="#18181B"
                        />
                    </Pressable>

                    {/* Income */}
                    <View className="mt-7">
                        <Text className="font-inter-regular text-base text-text-black">
                            Income
                        </Text>
                        <View className="flex-row items-baseline mt-1.5">
                            <Text className="font-figtree-bold text-[34px] leading-10 tracking-[-0.8px] text-text-black">
                                {incomeParts.whole}
                            </Text>
                            <Text className="font-figtree-bold text-[20px] leading-7 text-text-body">
                                {incomeParts.decimal}
                            </Text>
                        </View>
                    </View>

                    {/* Divider */}
                    <View className="h-[1px] bg-[#E5E7EB] my-5" />

                    {/* Expenses */}
                    <View>
                        <Text className="font-inter-regular text-base text-text-black">
                            Expenses
                        </Text>
                        <View className="flex-row items-baseline mt-1.5">
                            <Text className="font-figtree-bold text-[34px] leading-10 tracking-[-0.8px] text-text-black">
                                {expenseParts.whole}
                            </Text>
                            <Text className="font-figtree-bold text-[20px] leading-7 text-text-body">
                                {expenseParts.decimal}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Bottom Category Breakdown Section */}
                <View className="flex-1 bg-[#F5F5F7] px-5 pt-6 pb-4">
                    <Text className="font-inter-regular text-sm leading-5 text-text-body pr-6">
                        See where your money goes, broken down by spending category.
                    </Text>

                    {/* Segmented Horizontal Bar */}
                    <View className="w-full h-9 rounded-lg overflow-hidden flex-row gap-[2px] mt-5">
                        {activeInsight.categories.map((category) => (
                            <View
                                key={category.id}
                                className="h-full rounded-[3px]"
                                style={{
                                    flex: category.amount / totalCategoryAmount,
                                    backgroundColor: category.color,
                                }}
                            />
                        ))}
                    </View>

                    {/* Category List */}
                    <View className="mt-6 gap-5">
                        {activeInsight.categories.map((category) => (
                            <View
                                key={category.id}
                                className="flex-row items-center justify-between"
                            >
                                <View className="flex-row items-center gap-3">
                                    <View
                                        className="w-2 h-4 rounded-sm"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    <Text className="font-inter-regular text-[15px] text-text-body">
                                        {category.label}
                                    </Text>
                                </View>

                                <Text className="font-figtree-medium text-[15px] text-text-black">
                                    {formatNaira(category.amount)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* Month Picker Bottom Sheet */}
            <CustomBottomSheet
                visible={showMonthPicker}
                onClose={() => setShowMonthPicker(false)}
                style={{ backgroundColor: '#FFFFFF' }}
            >
                <View className="pt-1 pb-2">
                    <Text className="font-figtree-bold text-[22px] text-text-black mb-4">
                        Select month
                    </Text>
                    <View className="gap-2">
                        {MONTHLY_INSIGHTS.map((month) => {
                            const isSelected = month.id === selectedMonthId;
                            return (
                                <Pressable
                                    key={month.id}
                                    onPress={() => {
                                        setSelectedMonthId(month.id);
                                        setShowMonthPicker(false);
                                    }}
                                    accessibilityRole="button"
                                    className={`h-13 px-4 rounded-2xl flex-row items-center justify-between ${
                                        isSelected ? 'bg-[#EBFCEB]' : 'bg-[#F5F5F7]'
                                    }`}
                                >
                                    <Text
                                        className={`font-figtree-medium text-base ${
                                            isSelected ? 'text-primary' : 'text-text-black'
                                        }`}
                                    >
                                        {month.label}
                                    </Text>
                                    {isSelected ? (
                                        <SymbolView
                                            name={{
                                                ios: 'checkmark.circle.fill',
                                                android: 'check_circle',
                                                web: 'check_circle',
                                            }}
                                            size={20}
                                            tintColor="#0C490C"
                                        />
                                    ) : null}
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            </CustomBottomSheet>
        </View>
    );
}
