import { RecipientAvatar } from '@/components/transfer/recipient-avatar';
import {
    calculateStampDuty,
    formatNaira,
    formatNairaParts,
    getBankByCode,
    getInitials,
    NIGERIAN_BANKS,
    SPIKE_BADGE,
} from '@/components/transfer/transfer-data';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'react-native-toastify-expo';

type ActiveTab = 'timeline' | 'details';

type TimelineStep = {
    id: string;
    title: string;
    timestamp: string;
    state: 'completed' | 'failed';
};

function parseAmountValue(raw?: string): number {
    if (!raw) return 100000;
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 100000;
}

function cleanCounterpartyName(subtitle?: string, title?: string): string {
    if (subtitle) {
        const stripped = subtitle.replace(/^(To|From)\s+/i, '').trim();
        if (stripped) return stripped;
    }
    return title || 'Tomiwa Efosa';
}

function formatCategoryLabel(raw?: string): string {
    if (!raw) return 'Family';
    return raw
        .split('_')
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(' & ');
}

export default function TransactionDetailsScreen() {
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams<{
        id?: string;
        title?: string;
        subtitle?: string;
        amount?: string;
        isCredit?: string;
        status?: string;
        kind?: string;
        accountNumber?: string;
        bankCode?: string;
        bankName?: string;
        category?: string;
        remark?: string;
        reference?: string;
        dateLabel?: string;
    }>();

    const [activeTab, setActiveTab] = useState<ActiveTab>('timeline');

    const isCredit = params.isCredit === 'true';
    const isFailed = params.status === 'failed';
    const counterpartyName = useMemo(
        () => cleanCounterpartyName(params.subtitle, params.title),
        [params.subtitle, params.title],
    );
    const amountValue = useMemo(
        () => parseAmountValue(params.amount),
        [params.amount],
    );
    const amountParts = useMemo(
        () => formatNairaParts(amountValue),
        [amountValue],
    );

    const bankOption = useMemo(() => {
        if (params.bankCode === 'spike') return SPIKE_BADGE;
        if (params.bankCode) {
            return getBankByCode(params.bankCode) ?? NIGERIAN_BANKS[2];
        }
        return NIGERIAN_BANKS[2]; // First Bank default
    }, [params.bankCode]);

    const accountNo = params.accountNumber || '0183840405';
    const bankName = params.bankName || bankOption.name || 'First Bank';
    const categoryLabel = formatCategoryLabel(params.category);
    const remarkText =
        params.remark?.trim() ||
        (params.kind === 'electricity'
            ? 'Electricity bill payment'
            : params.kind === 'savings'
              ? 'Auto-save deposit'
              : 'Payment for groceries');
    const stampDuty = isCredit ? 0 : calculateStampDuty(amountValue);
    const totalDeducted = amountValue + stampDuty;
    const reference =
        params.reference ||
        `TRX-${(params.id || '8F2A9C4D71B6').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().padEnd(12, '8F2A9C4D71B6').slice(0, 12)}`;
    const datePrefix = params.dateLabel || 'Today';

    const timelineSteps: TimelineStep[] = useMemo(
        () => [
            {
                id: 'initiated',
                title: isCredit ? 'Deposit initiated' : 'Transfer initiated',
                timestamp: `${datePrefix}, 12:20:05 PM`,
                state: 'completed',
            },
            {
                id: 'processing',
                title: 'Bank processing',
                timestamp: `${datePrefix}, 12:20:09 PM`,
                state: 'completed',
            },
            {
                id: 'final',
                title: isFailed
                    ? 'Transfer failed'
                    : isCredit
                      ? 'Deposit completed'
                      : 'Transfer completed',
                timestamp: `${datePrefix}, 12:20:14 PM`,
                state: isFailed ? 'failed' : 'completed',
            },
        ],
        [isCredit, isFailed, datePrefix],
    );

    const handleClose = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/dashboard/transactions');
        }
    };

    const handleDownloadReceipt = async () => {
        try {
            const summary = [
                'SPIKE Transaction Receipt',
                `Status: ${isFailed ? 'Failed' : 'Completed'}`,
                `${isCredit ? 'Received from' : 'Sent to'}: ${counterpartyName}`,
                `Amount: ${formatNaira(amountValue)}`,
                `Account No.: ${accountNo}`,
                `Bank: ${bankName}`,
                `Stamp duty: ${formatNaira(stampDuty)}`,
                `Total: ${formatNaira(totalDeducted)}`,
                `Reference: ${reference}`,
            ].join('\n');

            await Share.share({
                title: 'SPIKE Transaction Receipt',
                message: summary,
            });
        } catch {
            toast.info('Receipt ready');
        }
    };

    return (
        <View
            className="flex-1 bg-white justify-between"
            style={{
                paddingTop: Math.max(insets.top, 16) + 8,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
            }}
        >
            <StatusBar style="dark" />

            {/* Top Close Bar */}
            <View className="px-5 pb-2">
                <Pressable
                    onPress={handleClose}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Close"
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

            {/* Scrollable Body */}
            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 12,
                    paddingBottom: 24,
                }}
            >
                {/* Hero Header */}
                <View className="items-center">
                    <RecipientAvatar
                        initials={getInitials(counterpartyName)}
                        bgColor="#FDE68A"
                        textColor="#78350F"
                        bank={bankOption}
                        size={66}
                    />

                    <Text className="font-inter-regular text-[15px] text-text-body mt-4">
                        {isCredit ? 'Received from ' : 'Sent to '}
                        <Text className="font-figtree-bold text-text-black">
                            {counterpartyName}
                        </Text>
                    </Text>

                    <View className="flex-row items-baseline mt-2">
                        <Text className="font-figtree-bold text-[44px] leading-[52px] tracking-[-1px] text-text-black">
                            ₦{amountParts.whole}
                        </Text>
                        <Text className="font-figtree-bold text-[26px] leading-[32px] text-[#A1A1AA]">
                            {amountParts.fraction}
                        </Text>
                    </View>
                </View>

                {/* Segmented Tab Control */}
                <View className="mt-7 bg-[#ECECEE] rounded-full p-1 flex-row">
                    <Pressable
                        onPress={() => setActiveTab('timeline')}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: activeTab === 'timeline' }}
                        className={`flex-1 py-2.5 rounded-full items-center justify-center ${
                            activeTab === 'timeline' ? 'bg-white' : ''
                        }`}
                        style={
                            activeTab === 'timeline'
                                ? {
                                      shadowColor: '#000',
                                      shadowOffset: { width: 0, height: 1 },
                                      shadowOpacity: 0.06,
                                      shadowRadius: 4,
                                      elevation: 2,
                                  }
                                : undefined
                        }
                    >
                        <Text
                            className={`text-[14px] ${
                                activeTab === 'timeline'
                                    ? 'font-inter-medium text-text-black'
                                    : 'font-inter-regular text-text-body'
                            }`}
                        >
                            Timeline
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setActiveTab('details')}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: activeTab === 'details' }}
                        className={`flex-1 py-2.5 rounded-full items-center justify-center ${
                            activeTab === 'details' ? 'bg-white' : ''
                        }`}
                        style={
                            activeTab === 'details'
                                ? {
                                      shadowColor: '#000',
                                      shadowOffset: { width: 0, height: 1 },
                                      shadowOpacity: 0.06,
                                      shadowRadius: 4,
                                      elevation: 2,
                                  }
                                : undefined
                        }
                    >
                        <Text
                            className={`text-[14px] ${
                                activeTab === 'details'
                                    ? 'font-inter-medium text-text-black'
                                    : 'font-inter-regular text-text-body'
                            }`}
                        >
                            Details
                        </Text>
                    </Pressable>
                </View>

                {/* TAB 1: TIMELINE */}
                {activeTab === 'timeline' ? (
                    <View className="mt-7 px-1">
                        {timelineSteps.map((step, index) => {
                            const isLast = index === timelineSteps.length - 1;
                            const stepFailed = step.state === 'failed';

                            return (
                                <View
                                    key={step.id}
                                    className="flex-row items-stretch"
                                >
                                    {/* Step Indicator + Vertical Line */}
                                    <View className="items-center mr-4">
                                        <View
                                            className={`w-10 h-10 rounded-full items-center justify-center ${
                                                stepFailed
                                                    ? 'bg-[#EF4444]'
                                                    : 'bg-[#22C55E]'
                                            }`}
                                        >
                                            <SymbolView
                                                name={
                                                    stepFailed
                                                        ? {
                                                              ios: 'xmark',
                                                              android: 'close',
                                                              web: 'close',
                                                          }
                                                        : {
                                                              ios: 'checkmark',
                                                              android: 'check',
                                                              web: 'check',
                                                          }
                                                }
                                                size={16}
                                                weight="bold"
                                                tintColor="#FFFFFF"
                                            />
                                        </View>
                                        {!isLast ? (
                                            <View className="w-[2px] flex-1 min-h-[28px] bg-[#22C55E]" />
                                        ) : null}
                                    </View>

                                    {/* Step Text */}
                                    <View
                                        className={`flex-1 ${
                                            isLast ? 'pb-2' : 'pb-7'
                                        }`}
                                    >
                                        <Text className="font-inter-medium text-[15px] leading-5 text-text-black mt-0.5">
                                            {step.title}
                                        </Text>
                                        <Text className="font-inter-regular text-[13px] text-text-body mt-1">
                                            {step.timestamp}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                ) : (
                    /* TAB 2: DETAILS */
                    <View className="mt-5">
                        <DetailRow label="Account No." value={accountNo} />
                        <DetailRow label="Bank name" value={bankName} />
                        <DetailRow label="From" value="Everyday wallet" />
                        <View className="flex-row items-center justify-between py-4 border-b border-[#ECECEE]">
                            <Text className="font-inter-regular text-[15px] text-text-body">
                                Category
                            </Text>
                            <View className="flex-row items-center gap-1.5">
                                <SymbolView
                                    name={{
                                        ios: 'person.2',
                                        android: 'group',
                                        web: 'group',
                                    }}
                                    size={15}
                                    tintColor="#52525B"
                                />
                                <Text className="font-inter-medium text-[15px] text-text-black">
                                    {categoryLabel}
                                </Text>
                            </View>
                        </View>
                        <DetailRow label="Remark" value={remarkText} />
                        <DetailRow
                            label="Stamp duty"
                            value={formatNaira(stampDuty)}
                        />
                        <DetailRow
                            label="Total to be deducted"
                            value={formatNaira(totalDeducted)}
                        />
                        <DetailRow
                            label="Reference"
                            value={reference}
                            isLast
                        />
                    </View>
                )}
            </ScrollView>

            {/* Bottom CTA */}
            <View className="px-5 pt-2">
                <Pressable
                    onPress={() => void handleDownloadReceipt()}
                    accessibilityRole="button"
                    accessibilityLabel="Download receipt"
                    className="w-full h-[54px] rounded-full bg-[#0F4C0F] items-center justify-center active:opacity-85"
                >
                    <Text className="font-inter-medium text-base text-white">
                        Download receipt
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

function DetailRow({
    label,
    value,
    isLast = false,
}: {
    label: string;
    value: string;
    isLast?: boolean;
}) {
    return (
        <View
            className={`flex-row items-center justify-between py-4 ${
                isLast ? '' : 'border-b border-[#ECECEE]'
            }`}
        >
            <Text className="font-inter-regular text-[15px] text-text-body">
                {label}
            </Text>
            <Text
                numberOfLines={1}
                className="font-inter-medium text-[15px] text-text-black max-w-[60%] text-right"
            >
                {value}
            </Text>
        </View>
    );
}
