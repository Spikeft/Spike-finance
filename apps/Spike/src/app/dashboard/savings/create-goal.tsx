import GoalCreatedView from '@/components/savings/goal-created-view';
import {
    formatNaira,
    formatNairaParts,
} from '@/components/transfer/transfer-data';
import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'react-native-toastify-expo';

type GoalStep = 1 | 2 | 3 | 4 | 'success';
type TimelineOption = '3m' | '6m' | '1y' | 'custom';
type FrequencyOption = 'Daily' | 'Weekly' | 'Monthly';

type PopularGoal = {
    id: string;
    label: string;
    emoji: string;
};

const POPULAR_GOALS: PopularGoal[] = [
    { id: 'christmas', label: 'Christmas Budget', emoji: '🎄' },
    { id: 'home-setup', label: 'Home setup', emoji: '🏡' },
    { id: 'course', label: 'Professional course', emoji: '🎓' },
    { id: 'rent', label: 'Rent', emoji: '🏠' },
    { id: 'emergency', label: 'Emergency fund', emoji: '🛟' },
    { id: 'wedding', label: 'Wedding', emoji: '💍' },
    { id: 'phone', label: 'New phone', emoji: '📱' },
];

const WEEK_DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
] as const;

const MONTH_DAYS = ['1st', '5th', '15th', '25th', '28th'] as const;

const CUSTOM_DATE_OPTIONS = [
    { label: '30 Jun 2027', shortLabel: '30 Jun', weeks: 31 },
    { label: '30 Sep 2027', shortLabel: '30 Sep', weeks: 44 },
    { label: '31 Dec 2027', shortLabel: '31 Dec', weeks: 57 },
    { label: '30 Jun 2028', shortLabel: '30 Jun', weeks: 83 },
];

const INTEREST_RATE = 0.1;

function formatShortDate(date: Date): string {
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][
        date.getDay()
    ];
    const monthName = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ][date.getMonth()];
    return `${dayName}, ${date.getDate()} ${monthName}`;
}

function getTargetDateShortLabel(
    timeline: TimelineOption,
    customDate: (typeof CUSTOM_DATE_OPTIONS)[number],
): string {
    if (timeline === 'custom') return customDate.shortLabel;
    const target = new Date();
    const months = timeline === '3m' ? 3 : timeline === '6m' ? 6 : 12;
    target.setMonth(target.getMonth() + months);
    const monthName = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ][target.getMonth()];
    return `${target.getDate()} ${monthName}`;
}

export default function CreateGoalScreen() {
    const insets = useSafeAreaInsets();
    const [step, setStep] = useState<GoalStep>(1);

    // Step 1: Goal name & emoji
    const [goalName, setGoalName] = useState('Home setup');
    const [goalEmoji, setGoalEmoji] = useState('🏡');

    // Step 2: Target amount & timeline
    const [targetDigits, setTargetDigits] = useState('500000');
    const [timeline, setTimeline] = useState<TimelineOption>('custom');
    const [customDate, setCustomDate] = useState(CUSTOM_DATE_OPTIONS[0]);
    const [isDateSheetOpen, setIsDateSheetOpen] = useState(false);

    // Step 3: Auto-save setup
    const [frequency, setFrequency] = useState<FrequencyOption>('Weekly');
    const [selectedDayOfWeek, setSelectedDayOfWeek] =
        useState<(typeof WEEK_DAYS)[number]>('Tuesday');
    const [selectedDayOfMonth, setSelectedDayOfMonth] =
        useState<(typeof MONTH_DAYS)[number]>('1st');
    const [autoSaveDigits, setAutoSaveDigits] = useState('20000');
    const [hasEditedAutoSave, setHasEditedAutoSave] = useState(false);
    const [startSavingToday, setStartSavingToday] = useState(true);
    const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

    const targetAmount = useMemo(() => {
        const parsed = Number(targetDigits.replace(/\D/g, ''));
        return Number.isFinite(parsed) ? parsed : 0;
    }, [targetDigits]);

    const targetParts = useMemo(
        () => formatNairaParts(targetAmount),
        [targetAmount],
    );

    const totalWeeks = useMemo(() => {
        if (timeline === '3m') return 13;
        if (timeline === '6m') return 26;
        if (timeline === '1y') return 52;
        return customDate.weeks;
    }, [timeline, customDate]);

    const suggestedWeekly = useMemo(() => {
        if (targetAmount <= 0) return 0;
        return Math.ceil(targetAmount / totalWeeks / 100) * 100;
    }, [targetAmount, totalWeeks]);

    const suggestedMonthly = useMemo(() => {
        if (targetAmount <= 0) return 0;
        const months = Math.max(1, Math.round(totalWeeks / 4.33));
        return Math.ceil(targetAmount / months / 100) * 100;
    }, [targetAmount, totalWeeks]);

    const suggestedDaily = useMemo(() => {
        if (targetAmount <= 0) return 0;
        const days = Math.max(1, totalWeeks * 7);
        return Math.ceil(targetAmount / days / 100) * 100;
    }, [targetAmount, totalWeeks]);

    const suggestedForFrequency = useMemo(() => {
        if (frequency === 'Daily') return suggestedDaily;
        if (frequency === 'Monthly') return suggestedMonthly;
        return suggestedWeekly;
    }, [frequency, suggestedDaily, suggestedWeekly, suggestedMonthly]);

    const autoSaveAmount = useMemo(() => {
        const parsed = Number(autoSaveDigits.replace(/\D/g, ''));
        return Number.isFinite(parsed) ? parsed : 0;
    }, [autoSaveDigits]);

    const estimatedInterest = useMemo(() => {
        const years = totalWeeks / 52;
        return Math.round(targetAmount * INTEREST_RATE * years);
    }, [targetAmount, totalWeeks]);

    const firstAutoSaveDateLabel = useMemo(() => {
        const d = new Date();
        if (!startSavingToday) {
            d.setDate(d.getDate() + (frequency === 'Daily' ? 1 : 7));
        }
        return formatShortDate(d);
    }, [startSavingToday, frequency]);

    const autoSaveSummaryText = useMemo(() => {
        if (!autoSaveEnabled) return 'Manual';
        const formatted = formatNaira(autoSaveAmount, false);
        if (frequency === 'Daily') return `${formatted} every day`;
        if (frequency === 'Monthly')
            return `${formatted} on the ${selectedDayOfMonth}`;
        return `${formatted} every ${selectedDayOfWeek}`;
    }, [
        autoSaveEnabled,
        autoSaveAmount,
        frequency,
        selectedDayOfWeek,
        selectedDayOfMonth,
    ]);

    const targetDateShort = useMemo(
        () => getTargetDateShortLabel(timeline, customDate),
        [timeline, customDate],
    );

    const handleSelectPopularGoal = (goal: PopularGoal) => {
        setGoalName(goal.label);
        setGoalEmoji(goal.emoji);
    };

    const handleFrequencyChange = (nextFreq: FrequencyOption) => {
        setFrequency(nextFreq);
        if (!hasEditedAutoSave) {
            const nextSuggested =
                nextFreq === 'Daily'
                    ? suggestedDaily
                    : nextFreq === 'Monthly'
                      ? suggestedMonthly
                      : suggestedWeekly;
            if (nextSuggested > 0) {
                setAutoSaveDigits(String(nextSuggested));
            }
        }
    };

    const handleBack = () => {
        Keyboard.dismiss();
        if (step === 1) {
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/dashboard/home/savings');
            }
        } else if (typeof step === 'number') {
            setStep((step - 1) as GoalStep);
        }
    };

    const handleDone = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/dashboard/home/savings');
        }
    };

    if (step === 'success') {
        return (
            <GoalCreatedView
                goalName={goalName.trim() || 'Savings Goal'}
                targetAmount={targetAmount}
                autoSaveEnabled={autoSaveEnabled}
                autoSaveAmount={autoSaveAmount}
                firstAutoSaveDateLabel={firstAutoSaveDateLabel}
                onAddMoneyNow={() => {
                    toast.success('Ready to fund your new goal!');
                    handleDone();
                }}
                onDone={handleDone}
            />
        );
    }

    const progressPercent = (step / 4) * 100;

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            className="flex-1 bg-white"
            style={{
                paddingTop: Math.max(insets.top, 16) + 8,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
            }}
        >
            <StatusBar style="dark" />

            {/* Top Progress Bar Header */}
            <View className="px-5 pb-4 flex-row items-center gap-4">
                <Pressable
                    onPress={handleBack}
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

                {/* Progress Track */}
                <View className="flex-1 h-1 rounded-full bg-[#ECECEE] overflow-hidden">
                    <View
                        className="h-full rounded-full bg-[#22C55E]"
                        style={{ width: `${progressPercent}%` }}
                    />
                </View>

                <Text className="font-inter-regular text-[13px] text-text-body">
                    {step} of 4
                </Text>
            </View>

            {/* STEP 1: WHAT ARE YOU SAVING FOR? */}
            {step === 1 ? (
                <View className="flex-1 justify-between px-5">
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
                    >
                        <Text className="font-figtree-bold text-[28px] leading-9 tracking-[-0.5px] text-text-black">
                            What are you saving for?
                        </Text>
                        <Text className="font-inter-regular text-sm text-text-body mt-1.5">
                            Pick one below or name your own.
                        </Text>

                        {/* Goal Name Input */}
                        <View className="mt-5 flex-row items-center gap-2.5 bg-[#ECECEE] rounded-[16px] px-4 h-[52px]">
                            <Text className="text-[20px]">{goalEmoji}</Text>
                            <TextInput
                                value={goalName}
                                onChangeText={setGoalName}
                                placeholder="e.g. Home setup"
                                placeholderTextColor="#9CA3AF"
                                returnKeyType="done"
                                className="flex-1 font-inter-medium text-[15px] text-text-black p-0"
                            />
                            {goalName.length > 0 ? (
                                <Pressable
                                    onPress={() => setGoalName('')}
                                    hitSlop={8}
                                >
                                    <SymbolView
                                        name={{
                                            ios: 'xmark.circle.fill',
                                            android: 'cancel',
                                            web: 'cancel',
                                        }}
                                        size={18}
                                        tintColor="#A1A1AA"
                                    />
                                </Pressable>
                            ) : null}
                        </View>

                        {/* Popular Goals */}
                        <Text className="font-inter-medium text-[14px] text-text-body mt-6 mb-3">
                            Popular goals
                        </Text>

                        <View className="flex-row flex-wrap gap-2.5">
                            {POPULAR_GOALS.map((goal) => {
                                const isSelected =
                                    goalName.trim().toLowerCase() ===
                                    goal.label.toLowerCase();
                                return (
                                    <Pressable
                                        key={goal.id}
                                        onPress={() =>
                                            handleSelectPopularGoal(goal)
                                        }
                                        className={`flex-row items-center gap-1.5 rounded-full px-4 py-2.5 border active:opacity-80 ${
                                            isSelected
                                                ? 'bg-[#DCFCE7] border-[#22C55E]'
                                                : 'bg-[#ECECEE] border-transparent'
                                        }`}
                                    >
                                        <Text className="text-[15px]">
                                            {goal.emoji}
                                        </Text>
                                        <Text
                                            className={`font-inter-medium text-[14px] ${
                                                isSelected
                                                    ? 'text-[#14532D]'
                                                    : 'text-text-black'
                                            }`}
                                        >
                                            {goal.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </ScrollView>

                    <Pressable
                        onPress={() => {
                            Keyboard.dismiss();
                            setStep(2);
                        }}
                        disabled={!goalName.trim()}
                        accessibilityRole="button"
                        accessibilityLabel="Continue"
                        className={`w-full h-[54px] rounded-full items-center justify-center ${
                            goalName.trim()
                                ? 'bg-[#0F4C0F] active:opacity-85'
                                : 'bg-[#89A589]'
                        }`}
                    >
                        <Text className="font-inter-medium text-base text-white">
                            Continue
                        </Text>
                    </Pressable>
                </View>
            ) : null}

            {/* STEP 2: HOW MUCH DO YOU NEED TO SAVE? */}
            {step === 2 ? (
                <View className="flex-1 justify-between px-5">
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
                    >
                        <Text className="font-figtree-bold text-[28px] leading-9 tracking-[-0.5px] text-text-black">
                            How much do you{'\n'}need to save?
                        </Text>
                        <Text className="font-inter-regular text-sm text-text-body mt-1.5">
                            You can change this later.
                        </Text>

                        {/* Target Amount Input */}
                        <View className="mt-6 pb-5 border-b border-[#ECECEE] flex-row items-baseline">
                            <Text className="font-figtree-bold text-[42px] leading-[50px] text-text-black">
                                ₦
                            </Text>
                            <TextInput
                                value={
                                    targetAmount > 0 ? targetParts.whole : ''
                                }
                                onChangeText={(text) => {
                                    const digits = text
                                        .replace(/\D/g, '')
                                        .slice(0, 9);
                                    setTargetDigits(digits);
                                }}
                                placeholder="0"
                                placeholderTextColor="#A1A1AA"
                                keyboardType="number-pad"
                                className="font-figtree-bold text-[42px] leading-[50px] tracking-[-1px] text-text-black p-0 min-w-[36px]"
                            />
                            <Text className="font-figtree-bold text-[26px] leading-[32px] text-[#A1A1AA]">
                                .00
                            </Text>
                        </View>

                        {/* By when? */}
                        <Text className="font-figtree-semibold text-[15px] text-text-black mt-5 mb-3">
                            By when?
                        </Text>

                        <View className="gap-3">
                            <View className="flex-row gap-3">
                                <TimelineCard
                                    label="In 3 months"
                                    selected={timeline === '3m'}
                                    onPress={() => setTimeline('3m')}
                                />
                                <TimelineCard
                                    label="In 6 months"
                                    selected={timeline === '6m'}
                                    onPress={() => setTimeline('6m')}
                                />
                            </View>
                            <View className="flex-row gap-3">
                                <TimelineCard
                                    label="In 1 year"
                                    selected={timeline === '1y'}
                                    onPress={() => setTimeline('1y')}
                                />
                                <TimelineCard
                                    label={customDate.label}
                                    selected={timeline === 'custom'}
                                    showCalendar
                                    onPress={() => {
                                        setTimeline('custom');
                                        setIsDateSheetOpen(true);
                                    }}
                                />
                            </View>
                        </View>

                        {/* Calculated Estimate */}
                        {targetAmount > 0 ? (
                            <Text className="font-inter-regular text-[14px] leading-6 text-text-body mt-5">
                                That&apos;s about{' '}
                                <Text className="font-inter-medium text-[#16A34A]">
                                    {formatNaira(suggestedWeekly, false)}
                                </Text>{' '}
                                a week Or{' '}
                                <Text className="font-inter-medium text-[#16A34A]">
                                    {formatNaira(suggestedMonthly, false)}
                                </Text>{' '}
                                a month, over {totalWeeks} weeks. You&apos;ll
                                also earn{' '}
                                <Text className="font-inter-medium text-[#16A34A]">
                                    10% p.a.
                                </Text>{' '}
                                on what you save.
                            </Text>
                        ) : null}
                    </ScrollView>

                    <Pressable
                        onPress={() => {
                            Keyboard.dismiss();
                            if (!hasEditedAutoSave && suggestedForFrequency > 0) {
                                setAutoSaveDigits(
                                    String(suggestedForFrequency),
                                );
                            }
                            setStep(3);
                        }}
                        disabled={targetAmount <= 0}
                        accessibilityRole="button"
                        accessibilityLabel="Continue"
                        className={`w-full h-[54px] rounded-full items-center justify-center ${
                            targetAmount > 0
                                ? 'bg-[#0F4C0F] active:opacity-85'
                                : 'bg-[#89A589]'
                        }`}
                    >
                        <Text className="font-inter-medium text-base text-white">
                            Continue
                        </Text>
                    </Pressable>

                    {/* Custom Target Date Sheet */}
                    <CustomBottomSheet
                        visible={isDateSheetOpen}
                        onClose={() => setIsDateSheetOpen(false)}
                        title="Choose target date"
                        maxHeight="55%"
                        scrollable
                    >
                        <View className="pt-2">
                            {CUSTOM_DATE_OPTIONS.map((option) => {
                                const isSelected =
                                    customDate.label === option.label;
                                return (
                                    <Pressable
                                        key={option.label}
                                        onPress={() => {
                                            setCustomDate(option);
                                            setTimeline('custom');
                                            setIsDateSheetOpen(false);
                                        }}
                                        className="flex-row items-center justify-between py-3.5 border-b border-[#ECECEE] active:opacity-70"
                                    >
                                        <Text
                                            className={`font-inter-medium text-[15px] ${
                                                isSelected
                                                    ? 'text-[#0F4C0F]'
                                                    : 'text-text-black'
                                            }`}
                                        >
                                            {option.label}
                                        </Text>
                                        {isSelected ? (
                                            <SymbolView
                                                name={{
                                                    ios: 'checkmark',
                                                    android: 'check',
                                                    web: 'check',
                                                }}
                                                size={16}
                                                weight="semibold"
                                                tintColor="#0F4C0F"
                                            />
                                        ) : null}
                                    </Pressable>
                                );
                            })}
                        </View>
                    </CustomBottomSheet>
                </View>
            ) : null}

            {/* STEP 3: SET UP AUTO-SAVE */}
            {step === 3 ? (
                <View className="flex-1 justify-between px-5">
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
                    >
                        <Text className="font-figtree-bold text-[28px] leading-9 tracking-[-0.5px] text-text-black">
                            Set up auto-save
                        </Text>
                        <Text className="font-inter-regular text-sm text-text-body mt-1.5">
                            We&apos;ll move money from your wallet for you.
                        </Text>

                        {/* Amount */}
                        <Text className="font-figtree-semibold text-[15px] text-text-black mt-6">
                            Amount
                        </Text>
                        <View className="mt-2 pb-4 border-b border-[#ECECEE] flex-row items-center justify-between">
                            <View className="flex-row items-baseline flex-1">
                                <Text className="font-figtree-bold text-[38px] leading-[46px] text-text-black">
                                    ₦
                                </Text>
                                <TextInput
                                    value={
                                        autoSaveAmount > 0
                                            ? autoSaveAmount.toLocaleString(
                                                  'en-NG',
                                              )
                                            : ''
                                    }
                                    onChangeText={(text) => {
                                        const digits = text
                                            .replace(/\D/g, '')
                                            .slice(0, 8);
                                        setHasEditedAutoSave(true);
                                        setAutoSaveDigits(digits);
                                    }}
                                    placeholder="0"
                                    placeholderTextColor="#A1A1AA"
                                    keyboardType="number-pad"
                                    className="font-figtree-bold text-[38px] leading-[46px] tracking-[-0.8px] text-text-black p-0 flex-1"
                                />
                            </View>

                            <Pressable
                                onPress={() => {
                                    setHasEditedAutoSave(false);
                                    setAutoSaveDigits(
                                        String(suggestedForFrequency),
                                    );
                                }}
                                className="bg-[#ECECEE] rounded-full px-3 py-1.5 active:opacity-75"
                            >
                                <Text className="font-inter-medium text-[12px] text-text-body">
                                    Suggested
                                </Text>
                            </Pressable>
                        </View>

                        {/* Choose frequency */}
                        <View className="py-5 border-b border-[#ECECEE]">
                            <Text className="font-figtree-semibold text-[15px] text-text-black mb-3">
                                Choose frequency
                            </Text>
                            <View className="flex-row flex-wrap gap-2.5">
                                {(
                                    [
                                        'Daily',
                                        'Weekly',
                                        'Monthly',
                                    ] as FrequencyOption[]
                                ).map((freq) => {
                                    const isSelected = frequency === freq;
                                    return (
                                        <Pressable
                                            key={freq}
                                            onPress={() =>
                                                handleFrequencyChange(freq)
                                            }
                                            className={`rounded-full px-5 py-2.5 border active:opacity-80 ${
                                                isSelected
                                                    ? 'bg-[#DCFCE7] border-[#22C55E]'
                                                    : 'bg-[#ECECEE] border-transparent'
                                            }`}
                                        >
                                            <Text
                                                className={`font-inter-medium text-[14px] ${
                                                    isSelected
                                                        ? 'text-[#14532D]'
                                                        : 'text-text-black'
                                                }`}
                                            >
                                                {freq}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>

                        {/* Weekly Days Selector */}
                        {frequency === 'Weekly' ? (
                            <View className="py-5 border-b border-[#ECECEE]">
                                <Text className="font-figtree-semibold text-[15px] text-text-black mb-3">
                                    Choose days of the week
                                </Text>
                                <View className="flex-row flex-wrap gap-2.5">
                                    {WEEK_DAYS.map((day) => {
                                        const isSelected =
                                            selectedDayOfWeek === day;
                                        return (
                                            <Pressable
                                                key={day}
                                                onPress={() =>
                                                    setSelectedDayOfWeek(day)
                                                }
                                                className={`rounded-full px-4 py-2.5 border active:opacity-80 ${
                                                    isSelected
                                                        ? 'bg-[#DCFCE7] border-[#22C55E]'
                                                        : 'bg-[#ECECEE] border-transparent'
                                                }`}
                                            >
                                                <Text
                                                    className={`font-inter-medium text-[14px] ${
                                                        isSelected
                                                            ? 'text-[#14532D]'
                                                            : 'text-text-black'
                                                    }`}
                                                >
                                                    {day}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </View>
                        ) : null}

                        {/* Monthly Day Selector */}
                        {frequency === 'Monthly' ? (
                            <View className="py-5 border-b border-[#ECECEE]">
                                <Text className="font-figtree-semibold text-[15px] text-text-black mb-3">
                                    Choose day of the month
                                </Text>
                                <View className="flex-row flex-wrap gap-2.5">
                                    {MONTH_DAYS.map((day) => {
                                        const isSelected =
                                            selectedDayOfMonth === day;
                                        return (
                                            <Pressable
                                                key={day}
                                                onPress={() =>
                                                    setSelectedDayOfMonth(day)
                                                }
                                                className={`rounded-full px-4 py-2.5 border active:opacity-80 ${
                                                    isSelected
                                                        ? 'bg-[#DCFCE7] border-[#22C55E]'
                                                        : 'bg-[#ECECEE] border-transparent'
                                                }`}
                                            >
                                                <Text
                                                    className={`font-inter-medium text-[14px] ${
                                                        isSelected
                                                            ? 'text-[#14532D]'
                                                            : 'text-text-black'
                                                    }`}
                                                >
                                                    {day}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </View>
                        ) : null}

                        {/* Start Saving Today Toggle */}
                        <View className="flex-row items-center justify-between pt-5">
                            <View className="flex-1 pr-4">
                                <Text className="font-figtree-semibold text-[15px] text-text-black">
                                    Start saving today
                                </Text>
                                <Text className="font-inter-regular text-[13px] text-text-body mt-0.5">
                                    We will deduct money from your wallet
                                </Text>
                            </View>
                            <Switch
                                value={startSavingToday}
                                onValueChange={setStartSavingToday}
                                trackColor={{
                                    false: '#D4D4D8',
                                    true: '#22C55E',
                                }}
                                thumbColor="#FFFFFF"
                            />
                        </View>
                    </ScrollView>

                    {/* Actions */}
                    <View className="gap-3 pt-2">
                        <Pressable
                            onPress={() => {
                                Keyboard.dismiss();
                                setAutoSaveEnabled(true);
                                setStep(4);
                            }}
                            disabled={autoSaveAmount <= 0}
                            accessibilityRole="button"
                            accessibilityLabel="Continue"
                            className={`w-full h-[54px] rounded-full items-center justify-center ${
                                autoSaveAmount > 0
                                    ? 'bg-[#0F4C0F] active:opacity-85'
                                    : 'bg-[#89A589]'
                            }`}
                        >
                            <Text className="font-inter-medium text-base text-white">
                                Continue
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => {
                                Keyboard.dismiss();
                                setAutoSaveEnabled(false);
                                setStep(4);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="I'll add money myself"
                            className="w-full h-[54px] rounded-full bg-[#ECECEE] items-center justify-center active:opacity-80"
                        >
                            <Text className="font-inter-medium text-base text-text-black">
                                I&apos;ll add money myself
                            </Text>
                        </Pressable>
                    </View>
                </View>
            ) : null}

            {/* STEP 4: REVIEW & CREATE GOAL */}
            {step === 4 ? (
                <View className="flex-1 justify-between px-5">
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
                    >
                        {/* Hero Summary */}
                        <View className="items-center">
                            <Text className="text-[52px] leading-[60px]">
                                {goalEmoji}
                            </Text>
                            <Text className="font-figtree-semibold text-[18px] text-text-black mt-3">
                                {goalName.trim() || 'Savings Goal'}
                            </Text>
                            <View className="flex-row items-baseline mt-1.5">
                                <Text className="font-figtree-bold text-[44px] leading-[52px] tracking-[-1px] text-text-black">
                                    ₦{targetParts.whole}
                                </Text>
                                <Text className="font-figtree-bold text-[26px] leading-[32px] text-[#A1A1AA]">
                                    {targetParts.fraction}
                                </Text>
                            </View>
                        </View>

                        {/* Breakdown Table */}
                        <View className="mt-8">
                            <SummaryRow
                                label="Auto-save"
                                value={autoSaveSummaryText}
                            />
                            {autoSaveEnabled ? (
                                <SummaryRow
                                    label="First auto-save"
                                    value={firstAutoSaveDateLabel}
                                />
                            ) : null}
                            <SummaryRow label="From" value="Everyday wallet" />
                            <SummaryRow label="Interest" value="10% p.a" />
                            <SummaryRow
                                label={`Est. interest by ${targetDateShort}`}
                                value={formatNaira(estimatedInterest)}
                            />
                            <SummaryRow
                                label="Withdrawals"
                                value="Anytime, no fee"
                                isLast
                            />
                        </View>
                    </ScrollView>

                    {/* Terms + Create Goal CTA */}
                    <View className="pt-2">
                        <Text className="font-inter-regular text-[12px] leading-5 text-text-body text-center px-4 mb-4">
                            By Creating goal, you agree to SPIKE&apos;s{' '}
                            <Text className="text-[#16A34A] underline">
                                Terms of Service
                            </Text>{' '}
                            and acknowledge our{' '}
                            <Text className="text-[#16A34A] underline">
                                Privacy Policy.
                            </Text>
                        </Text>

                        <Pressable
                            onPress={() => setStep('success')}
                            accessibilityRole="button"
                            accessibilityLabel="Create goal"
                            className="w-full h-[54px] rounded-full bg-[#0F4C0F] items-center justify-center active:opacity-85"
                        >
                            <Text className="font-inter-medium text-base text-white">
                                Create goal
                            </Text>
                        </Pressable>
                    </View>
                </View>
            ) : null}
        </KeyboardAvoidingView>
    );
}

function TimelineCard({
    label,
    selected,
    showCalendar = false,
    onPress,
}: {
    label: string;
    selected: boolean;
    showCalendar?: boolean;
    onPress: () => void;
}) {
    return (
        <Pressable
            onPress={onPress}
            className={`flex-1 flex-row items-center gap-2 rounded-[16px] px-4 py-4 border active:opacity-80 ${
                selected
                    ? 'bg-[#DCFCE7] border-[#22C55E]'
                    : 'bg-white border-[#E5E7EB]'
            }`}
        >
            {showCalendar ? (
                <SymbolView
                    name={{
                        ios: 'calendar',
                        android: 'calendar_today',
                        web: 'calendar_today',
                    }}
                    size={16}
                    tintColor={selected ? '#14532D' : '#52525B'}
                />
            ) : null}
            <Text
                numberOfLines={1}
                className={`font-inter-medium text-[14px] ${
                    selected ? 'text-[#14532D]' : 'text-text-black'
                }`}
            >
                {label}
            </Text>
        </Pressable>
    );
}

function SummaryRow({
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
            <Text className="font-inter-medium text-[15px] text-text-black text-right">
                {value}
            </Text>
        </View>
    );
}
