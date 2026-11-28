import PinKeypad from '@/components/onboarding/PinKeypad';
import AuthorizeTransferModal from '@/components/transfer/authorize-transfer-modal';
import FavouritesListView from '@/components/transfer/favourites-list-view';
import { BankBadge, RecipientAvatar } from '@/components/transfer/recipient-avatar';
import {
    ACCOUNT_SUGGESTIONS,
    AVAILABLE_WITHDRAW_BALANCE,
    BankOption,
    calculateStampDuty,
    FAVOURITE_RECIPIENTS,
    FAVOURITES_DIRECTORY,
    formatNaira,
    formatNairaParts,
    getBankByCode,
    getInitials,
    maskAccountNumber,
    NIGERIAN_BANKS,
    resolveAccountName,
    resolveSpikeTagName,
    SPIKE_BADGE,
    SPIKE_TAG_SUGGESTIONS,
    TRANSFER_CATEGORIES,
    TransferRecipient,
} from '@/components/transfer/transfer-data';
import TransferStatusView from '@/components/transfer/transfer-status-view';
import CustomBottomSheet from '@/components/ui/custom-bottom-sheet';
import { ImageSource } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type TransferMode = 'bank' | 'spike-tag';
type TransferStep =
    | 'recipient'
    | 'favourites'
    | 'amount'
    | 'review'
    | 'sending'
    | 'success';

type TransferFlowScreenProps = {
    mode: TransferMode;
};

export default function TransferFlowScreen({ mode }: TransferFlowScreenProps) {
    const insets = useSafeAreaInsets();
    const isSpikeTag = mode === 'spike-tag';

    const [step, setStep] = useState<TransferStep>('recipient');

    // Favourites directory state (supports removal in FavouritesListView)
    const [favouritesDirectory, setFavouritesDirectory] =
        useState<TransferRecipient[]>(FAVOURITES_DIRECTORY);

    // Step 1: Recipient state
    const [accountNumber, setAccountNumber] = useState('');
    const [spikeTag, setSpikeTag] = useState('');
    const [selectedBank, setSelectedBank] = useState<BankOption | undefined>(
        undefined,
    );
    const [accountName, setAccountName] = useState('');
    const [recipientAvatar, setRecipientAvatar] = useState<{
        initials: string;
        bgColor: string;
        textColor: string;
        avatar?: ImageSource;
    }>({
        initials: 'TE',
        bgColor: '#FDE68A',
        textColor: '#78350F',
    });
    const [isBankPickerOpen, setIsBankPickerOpen] = useState(false);
    const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);

    // Step 2: Amount state
    const [amountDigits, setAmountDigits] = useState('');
    const [remark, setRemark] = useState('');
    const [category, setCategory] = useState('');
    const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
    const [isRemarkFocused, setIsRemarkFocused] = useState(false);

    // Step 3: Authorize modal
    const [showAuthorizeModal, setShowAuthorizeModal] = useState(false);

    // Auto-resolve account name in bank mode when 10 digits & bank selected
    useEffect(() => {
        if (isSpikeTag) return;
        if (accountNumber.length === 10 && selectedBank) {
            if (!accountName) {
                const resolved = resolveAccountName(
                    accountNumber,
                    selectedBank.code,
                );
                setAccountName(resolved);
                setRecipientAvatar({
                    initials: getInitials(resolved),
                    bgColor: '#FDE68A',
                    textColor: '#78350F',
                });
            }
        } else if (accountNumber.length < 10) {
            setAccountName('');
        }
    }, [isSpikeTag, accountNumber, selectedBank, accountName]);

    // Auto-resolve exact SPIKE tag match when user finishes typing a known tag
    useEffect(() => {
        if (!isSpikeTag) return;
        const cleaned = spikeTag.replace(/^@+/, '').trim();
        if (cleaned.length < 3) {
            setAccountName('');
            return;
        }
        const exact = [...SPIKE_TAG_SUGGESTIONS, ...favouritesDirectory].find(
            (item) => item.spikeTag?.toLowerCase() === cleaned.toLowerCase(),
        );
        if (exact) {
            setAccountName(exact.fullName);
            setRecipientAvatar({
                initials: exact.initials,
                bgColor: exact.avatarBgColor,
                textColor: exact.avatarTextColor,
                avatar: exact.avatar,
            });
        } else if (suggestionsDismissed) {
            const resolved = resolveSpikeTagName(cleaned);
            setAccountName(resolved);
            setRecipientAvatar({
                initials: getInitials(resolved),
                bgColor: '#FDE68A',
                textColor: '#78350F',
            });
        }
    }, [isSpikeTag, spikeTag, suggestionsDismissed, favouritesDirectory]);

    // Auto-transition sending -> success
    useEffect(() => {
        if (step !== 'sending') return;
        const timer = setTimeout(() => {
            setStep('success');
        }, 1800);
        return () => clearTimeout(timer);
    }, [step]);

    // Bank account suggestions
    const matchingBankSuggestions = useMemo(() => {
        if (
            isSpikeTag ||
            accountNumber.length < 3 ||
            accountNumber.length >= 10 ||
            suggestionsDismissed
        ) {
            return [];
        }
        const filtered = ACCOUNT_SUGGESTIONS.filter((item) =>
            item.accountNumber.includes(accountNumber),
        );
        return filtered.length > 0 ? filtered : ACCOUNT_SUGGESTIONS.slice(0, 3);
    }, [isSpikeTag, accountNumber, suggestionsDismissed]);

    // SPIKE tag suggestions
    const matchingTagSuggestions = useMemo(() => {
        if (!isSpikeTag || suggestionsDismissed) return [];
        const q = spikeTag.replace(/^@+/, '').trim().toLowerCase();
        if (q.length < 2) return [];
        const filtered = SPIKE_TAG_SUGGESTIONS.filter(
            (item) =>
                item.spikeTag?.toLowerCase().includes(q) ||
                item.fullName.toLowerCase().includes(q),
        );
        return filtered.length > 0 ? filtered : SPIKE_TAG_SUGGESTIONS.slice(0, 3);
    }, [isSpikeTag, spikeTag, suggestionsDismissed]);

    const showBankSuggestions =
        !isSpikeTag &&
        step === 'recipient' &&
        !isBankPickerOpen &&
        matchingBankSuggestions.length > 0;

    const showTagSuggestions =
        isSpikeTag &&
        step === 'recipient' &&
        matchingTagSuggestions.length > 0;

    const numericAmount = useMemo(() => {
        if (!amountDigits) return 0;
        return Number(amountDigits);
    }, [amountDigits]);

    const amountParts = useMemo(
        () => formatNairaParts(numericAmount),
        [numericAmount],
    );

    const stampDuty = useMemo(
        () => (isSpikeTag ? 0 : calculateStampDuty(numericAmount)),
        [isSpikeTag, numericAmount],
    );

    const totalDeducted = numericAmount + stampDuty;
    const isInsufficientBalance = numericAmount > AVAILABLE_WITHDRAW_BALANCE;

    const canContinueRecipient = isSpikeTag
        ? spikeTag.replace(/^@+/, '').trim().length >= 3 && Boolean(accountName)
        : accountNumber.length === 10 &&
          Boolean(selectedBank) &&
          Boolean(accountName);

    const canContinueAmount = numericAmount > 0 && !isInsufficientBalance;

    const activeRecipientBadge = isSpikeTag ? SPIKE_BADGE : selectedBank;

    const activeRecipientSubtitle = isSpikeTag
        ? `@${spikeTag.replace(/^@+/, '')}, SPIKE`
        : `${maskAccountNumber(accountNumber)}${
              selectedBank ? `, ${selectedBank.name}` : ''
          }`;

    const handleSelectRecipientPreset = (recipient: TransferRecipient) => {
        const bank = getBankByCode(recipient.bankCode);
        setAccountNumber(recipient.accountNumber);
        setSelectedBank(bank);
        setSpikeTag(
            recipient.spikeTag ??
                recipient.firstName.toLowerCase().replace(/\s+/g, ''),
        );
        setAccountName(recipient.fullName);
        setRecipientAvatar({
            initials: recipient.initials,
            bgColor: recipient.avatarBgColor,
            textColor: recipient.avatarTextColor,
            avatar: recipient.avatar,
        });
        setSuggestionsDismissed(true);
        setIsBankPickerOpen(false);
        Keyboard.dismiss();
    };

    const handleAccountDigit = (digit: string) => {
        if (accountNumber.length >= 10) return;
        setSuggestionsDismissed(false);
        setAccountName('');
        setAccountNumber((prev) => `${prev}${digit}`);
    };

    const handleAccountDelete = () => {
        setSuggestionsDismissed(false);
        setAccountName('');
        setAccountNumber((prev) => prev.slice(0, -1));
    };

    const handleTagChange = (value: string) => {
        const cleaned = value.replace(/[^a-zA-Z0-9._]/g, '').slice(0, 24);
        setSpikeTag(cleaned);
        setSuggestionsDismissed(false);
        if (cleaned.length < 3) {
            setAccountName('');
        }
    };

    const handleSelectBank = (bank: BankOption) => {
        setSelectedBank(bank);
        setIsBankPickerOpen(false);
        if (accountNumber.length === 10) {
            const resolved = resolveAccountName(accountNumber, bank.code);
            setAccountName(resolved);
            setRecipientAvatar({
                initials: getInitials(resolved),
                bgColor: '#FDE68A',
                textColor: '#78350F',
            });
        }
    };

    const handleAmountDigit = (digit: string) => {
        setAmountDigits((prev) => {
            if (prev === '' && digit === '0') return '';
            if (prev.length >= 9) return prev;
            return `${prev}${digit}`;
        });
    };

    const handleAmountDelete = () => {
        setAmountDigits((prev) => prev.slice(0, -1));
    };

    const handleAuthorized = () => {
        setShowAuthorizeModal(false);
        setStep('sending');
    };

    const handleCloseFlow = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/dashboard/home');
        }
    };

    const handleViewTransaction = () => {
        router.replace({
            pathname: '/dashboard/transactions/[id]',
            params: {
                id: `trx-${Date.now()}`,
                title: isSpikeTag ? 'SPIKE Transfer' : 'Transfer',
                subtitle: `To ${accountName || 'Recipient'}`,
                amount: formatNaira(numericAmount),
                isCredit: 'false',
                status: 'success',
                kind: 'transfer',
                accountNumber: isSpikeTag
                    ? `@${spikeTag.replace(/^@+/, '')}`
                    : accountNumber,
                bankCode: isSpikeTag ? 'spike' : (selectedBank?.code ?? 'firstbank'),
                bankName: isSpikeTag ? 'SPIKE' : (selectedBank?.name ?? 'First Bank'),
                category: category || 'Family',
                remark: remark.trim(),
            },
        });
    };

    // Favourites Directory View
    if (step === 'favourites') {
        return (
            <FavouritesListView
                mode={mode}
                favourites={favouritesDirectory}
                onBack={() => setStep('recipient')}
                onSelectRecipient={(recipient) => {
                    handleSelectRecipientPreset(recipient);
                    setStep('recipient');
                }}
                onRemoveFavourite={(id) => {
                    setFavouritesDirectory((prev) =>
                        prev.filter((item) => item.id !== id),
                    );
                }}
            />
        );
    }

    // Sending / Success full-screen green status view
    if (step === 'sending' || step === 'success') {
        return (
            <TransferStatusView
                status={step}
                amount={numericAmount}
                recipientName={accountName || 'Recipient'}
                onClose={handleCloseFlow}
                onViewTransaction={handleViewTransaction}
            />
        );
    }

    const headerTitle =
        step === 'recipient'
            ? isSpikeTag
                ? 'Transfer to SPIKE tag'
                : 'Transfer to Bank'
            : step === 'amount'
              ? 'Amount to send'
              : 'Review and send';

    const handleHeaderLeftPress = () => {
        if (step === 'recipient') {
            handleCloseFlow();
        } else if (step === 'amount') {
            Keyboard.dismiss();
            setStep('recipient');
        } else if (step === 'review') {
            setStep('amount');
        }
    };

    return (
        <View
            className="flex-1 bg-white"
            style={{ paddingTop: Math.max(insets.top, 16) + 8 }}
        >
            <StatusBar style="dark" />

            {/* Top Navigation Bar */}
            <View className="px-5 pb-3 flex-row items-center justify-between">
                <Pressable
                    onPress={handleHeaderLeftPress}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={step === 'recipient' ? 'Close' : 'Back'}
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
                        name={
                            step === 'recipient'
                                ? { ios: 'xmark', android: 'close', web: 'close' }
                                : {
                                      ios: 'arrow.left',
                                      android: 'arrow_back',
                                      web: 'arrow_back',
                                  }
                        }
                        size={18}
                        weight="medium"
                        tintColor="#18181B"
                    />
                </Pressable>

                <Text className="font-figtree-bold text-[17px] text-text-black">
                    {headerTitle}
                </Text>

                <View className="w-11" />
            </View>

            {/* STEP 1: RECIPIENT */}
            {step === 'recipient' ? (
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' && isSpikeTag ? 'padding' : undefined}
                    className="flex-1 justify-between"
                >
                    <View className="flex-1">
                        {/* Favourites Section */}
                        <View className="px-5 pt-2 pb-4 border-b border-[#ECECEE]">
                            <Pressable
                                onPress={() => {
                                    Keyboard.dismiss();
                                    setStep('favourites');
                                }}
                                accessibilityRole="button"
                                accessibilityLabel="Favourites"
                                className="flex-row items-center gap-1.5 self-start active:opacity-70"
                            >
                                <SymbolView
                                    name={{
                                        ios: 'star',
                                        android: 'star_outline',
                                        web: 'star_outline',
                                    }}
                                    size={16}
                                    tintColor="#6E6E73"
                                />
                                <Text className="font-inter-medium text-sm text-text-body">
                                    Favourites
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
                                contentContainerStyle={{
                                    gap: 16,
                                    paddingTop: 14,
                                    paddingBottom: 2,
                                }}
                            >
                                {FAVOURITE_RECIPIENTS.map((fav) => (
                                    <Pressable
                                        key={fav.id}
                                        onPress={() =>
                                            handleSelectRecipientPreset(fav)
                                        }
                                        className="items-center w-[62px] active:opacity-75"
                                    >
                                        <RecipientAvatar
                                            initials={fav.initials}
                                            bgColor={fav.avatarBgColor}
                                            textColor={fav.avatarTextColor}
                                            avatar={fav.avatar}
                                            bank={
                                                isSpikeTag
                                                    ? undefined
                                                    : getBankByCode(fav.bankCode)
                                            }
                                            size={58}
                                        />
                                        <Text
                                            numberOfLines={1}
                                            className="font-inter-medium text-[13px] text-text-black mt-2 text-center"
                                        >
                                            {fav.firstName}
                                        </Text>
                                    </Pressable>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Form Fields */}
                        <View className="px-5 pt-2 relative flex-1">
                            {isSpikeTag ? (
                                <>
                                    {/* Tag Row */}
                                    <View className="flex-row items-center py-4 border-b border-[#ECECEE]">
                                        <Text className="w-[92px] font-inter-medium text-[15px] text-text-black">
                                            Tag
                                        </Text>
                                        <TextInput
                                            value={spikeTag}
                                            onChangeText={handleTagChange}
                                            placeholder="Enter SPIKE tag"
                                            placeholderTextColor="#9CA3AF"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            returnKeyType="done"
                                            onSubmitEditing={() => {
                                                if (spikeTag.trim().length >= 3) {
                                                    setSuggestionsDismissed(true);
                                                }
                                            }}
                                            className="flex-1 font-inter-regular text-[16px] text-text-black p-0"
                                        />
                                        {spikeTag.length > 0 ? (
                                            <Pressable
                                                onPress={() => {
                                                    setSpikeTag('');
                                                    setAccountName('');
                                                    setSuggestionsDismissed(false);
                                                }}
                                                hitSlop={8}
                                            >
                                                <SymbolView
                                                    name={{
                                                        ios: 'xmark.circle.fill',
                                                        android: 'cancel',
                                                        web: 'cancel',
                                                    }}
                                                    size={18}
                                                    tintColor="#C7C7CC"
                                                />
                                            </Pressable>
                                        ) : null}
                                    </View>

                                    {/* Floating SPIKE Tag Suggestions Card */}
                                    {showTagSuggestions ? (
                                        <View
                                            className="absolute left-[84px] right-5 top-[58px] bg-white rounded-[24px] py-2 z-30 border border-[#F0F0F2]"
                                            style={{
                                                shadowColor: '#000',
                                                shadowOffset: {
                                                    width: 0,
                                                    height: 10,
                                                },
                                                shadowOpacity: 0.12,
                                                shadowRadius: 24,
                                                elevation: 10,
                                            }}
                                        >
                                            {matchingTagSuggestions.map((item) => (
                                                <Pressable
                                                    key={item.id}
                                                    onPress={() =>
                                                        handleSelectRecipientPreset(
                                                            item,
                                                        )
                                                    }
                                                    className="flex-row items-center gap-3 px-4 py-3 active:bg-[#F5F5F7]"
                                                >
                                                    <RecipientAvatar
                                                        initials={item.initials}
                                                        bgColor={
                                                            item.avatarBgColor
                                                        }
                                                        textColor={
                                                            item.avatarTextColor
                                                        }
                                                        size={36}
                                                    />
                                                    <View className="flex-1">
                                                        <HighlightedTag
                                                            tag={
                                                                item.spikeTag ??
                                                                item.firstName
                                                            }
                                                            query={spikeTag}
                                                        />
                                                        <Text className="font-inter-regular text-[13px] text-text-body mt-0.5">
                                                            {item.fullName}
                                                        </Text>
                                                    </View>
                                                </Pressable>
                                            ))}
                                        </View>
                                    ) : null}

                                    {/* Name Row */}
                                    <View className="flex-row items-center py-4 border-b border-[#ECECEE]">
                                        <Text className="w-[92px] font-inter-medium text-[15px] text-text-black">
                                            Name
                                        </Text>
                                        <Text
                                            className={`flex-1 font-inter-medium text-[15px] ${
                                                accountName
                                                    ? 'text-text-black'
                                                    : 'text-[#9CA3AF]'
                                            }`}
                                        >
                                            {accountName || ''}
                                        </Text>
                                    </View>

                                    {/* Continue CTA */}
                                    <View
                                        className="mt-auto"
                                        style={{
                                            paddingBottom:
                                                Math.max(insets.bottom, 16) + 8,
                                        }}
                                    >
                                        <Pressable
                                            onPress={() => {
                                                Keyboard.dismiss();
                                                setStep('amount');
                                            }}
                                            disabled={!canContinueRecipient}
                                            accessibilityRole="button"
                                            accessibilityLabel="Continue"
                                            className={`w-full h-[52px] rounded-full items-center justify-center ${
                                                canContinueRecipient
                                                    ? 'bg-[#0F4C0F] active:opacity-85'
                                                    : 'bg-[#89A589]'
                                            }`}
                                        >
                                            <Text className="font-inter-medium text-base text-white">
                                                Continue
                                            </Text>
                                        </Pressable>
                                    </View>
                                </>
                            ) : (
                                <>
                                    {/* Number Row */}
                                    <Pressable
                                        onPress={() =>
                                            setIsBankPickerOpen(false)
                                        }
                                        className="flex-row items-center py-4 border-b border-[#ECECEE]"
                                    >
                                        <Text className="w-[92px] font-inter-medium text-[15px] text-text-black">
                                            Number
                                        </Text>
                                        <Text
                                            className={`flex-1 font-inter-regular text-[16px] ${
                                                accountNumber
                                                    ? 'text-text-black'
                                                    : 'text-[#9CA3AF]'
                                            }`}
                                        >
                                            {accountNumber || '0123456789'}
                                        </Text>
                                        {accountNumber.length > 0 ? (
                                            <Pressable
                                                onPress={() => {
                                                    setAccountNumber('');
                                                    setAccountName('');
                                                    setSuggestionsDismissed(false);
                                                }}
                                                hitSlop={8}
                                            >
                                                <SymbolView
                                                    name={{
                                                        ios: 'xmark.circle.fill',
                                                        android: 'cancel',
                                                        web: 'cancel',
                                                    }}
                                                    size={18}
                                                    tintColor="#C7C7CC"
                                                />
                                            </Pressable>
                                        ) : null}
                                    </Pressable>

                                    {/* Bank Row */}
                                    <Pressable
                                        onPress={() =>
                                            setIsBankPickerOpen((prev) => !prev)
                                        }
                                        className="flex-row items-center py-4 border-b border-[#ECECEE] active:opacity-75"
                                    >
                                        <Text className="w-[92px] font-inter-medium text-[15px] text-text-black">
                                            Bank
                                        </Text>
                                        <View className="flex-1 flex-row items-center gap-2.5">
                                            {selectedBank ? (
                                                <>
                                                    <BankBadge
                                                        bank={selectedBank}
                                                        size={24}
                                                    />
                                                    <Text className="font-inter-regular text-[16px] text-text-black">
                                                        {selectedBank.name}
                                                    </Text>
                                                </>
                                            ) : (
                                                <Text className="font-inter-regular text-[16px] text-[#9CA3AF]">
                                                    Select bank
                                                </Text>
                                            )}
                                        </View>
                                        <SymbolView
                                            name={{
                                                ios: isBankPickerOpen
                                                    ? 'chevron.up'
                                                    : 'chevron.down',
                                                android: isBankPickerOpen
                                                    ? 'keyboard_arrow_up'
                                                    : 'keyboard_arrow_down',
                                                web: isBankPickerOpen
                                                    ? 'keyboard_arrow_up'
                                                    : 'keyboard_arrow_down',
                                            }}
                                            size={14}
                                            weight="medium"
                                            tintColor="#6E6E73"
                                        />
                                    </Pressable>

                                    {/* Floating Account Suggestions Card */}
                                    {showBankSuggestions ? (
                                        <View
                                            className="absolute left-[84px] right-5 top-[58px] bg-white rounded-[24px] py-2 z-30 border border-[#F0F0F2]"
                                            style={{
                                                shadowColor: '#000',
                                                shadowOffset: {
                                                    width: 0,
                                                    height: 10,
                                                },
                                                shadowOpacity: 0.12,
                                                shadowRadius: 24,
                                                elevation: 10,
                                            }}
                                        >
                                            {matchingBankSuggestions.map(
                                                (item) => {
                                                    const bank = getBankByCode(
                                                        item.bankCode,
                                                    );
                                                    return (
                                                        <Pressable
                                                            key={item.id}
                                                            onPress={() =>
                                                                handleSelectRecipientPreset(
                                                                    item,
                                                                )
                                                            }
                                                            className="flex-row items-center gap-3 px-4 py-3 active:bg-[#F5F5F7]"
                                                        >
                                                            <RecipientAvatar
                                                                initials={
                                                                    item.initials
                                                                }
                                                                bgColor={
                                                                    item.avatarBgColor
                                                                }
                                                                textColor={
                                                                    item.avatarTextColor
                                                                }
                                                                size={36}
                                                            />
                                                            <View className="flex-1">
                                                                <Text className="font-inter-medium text-[15px] text-text-black">
                                                                    {
                                                                        item.fullName
                                                                    }
                                                                </Text>
                                                                <Text className="font-inter-regular text-[13px] text-text-body mt-0.5">
                                                                    {maskAccountNumber(
                                                                        item.accountNumber,
                                                                    )}
                                                                    {bank
                                                                        ? `, ${bank.name}`
                                                                        : ''}
                                                                </Text>
                                                            </View>
                                                        </Pressable>
                                                    );
                                                },
                                            )}
                                        </View>
                                    ) : null}

                                    {/* Bank Selection Dropdown Card */}
                                    {isBankPickerOpen ? (
                                        <View
                                            className="mt-3 flex-1 bg-white rounded-[24px] border border-[#F0F0F2] overflow-hidden mb-4"
                                            style={{
                                                shadowColor: '#000',
                                                shadowOffset: {
                                                    width: 0,
                                                    height: 6,
                                                },
                                                shadowOpacity: 0.08,
                                                shadowRadius: 18,
                                                elevation: 6,
                                            }}
                                        >
                                            <ScrollView
                                                showsVerticalScrollIndicator={
                                                    false
                                                }
                                                contentContainerStyle={{
                                                    paddingVertical: 8,
                                                }}
                                            >
                                                {NIGERIAN_BANKS.map((bank) => {
                                                    const isSelected =
                                                        selectedBank?.code ===
                                                        bank.code;
                                                    return (
                                                        <Pressable
                                                            key={bank.code}
                                                            onPress={() =>
                                                                handleSelectBank(
                                                                    bank,
                                                                )
                                                            }
                                                            className={`flex-row items-center gap-3.5 px-4 py-3.5 active:bg-[#F5F5F7] ${
                                                                isSelected
                                                                    ? 'bg-[#F5F9F5]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <BankBadge
                                                                bank={bank}
                                                                size={34}
                                                            />
                                                            <Text className="flex-1 font-inter-medium text-[15px] text-text-black">
                                                                {bank.name}
                                                            </Text>
                                                            {isSelected ? (
                                                                <SymbolView
                                                                    name={{
                                                                        ios: 'checkmark',
                                                                        android:
                                                                            'check',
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
                                            </ScrollView>
                                        </View>
                                    ) : (
                                        <>
                                            {/* Name Row */}
                                            <View className="flex-row items-center py-4 border-b border-[#ECECEE]">
                                                <Text className="w-[92px] font-inter-medium text-[15px] text-text-black">
                                                    Name
                                                </Text>
                                                <Text
                                                    className={`flex-1 font-inter-medium text-[15px] ${
                                                        accountName
                                                            ? 'text-text-black'
                                                            : 'text-[#9CA3AF]'
                                                    }`}
                                                >
                                                    {accountName || ''}
                                                </Text>
                                            </View>

                                            {/* Continue CTA */}
                                            <View className="mt-auto mb-4">
                                                <Pressable
                                                    onPress={() =>
                                                        setStep('amount')
                                                    }
                                                    disabled={
                                                        !canContinueRecipient
                                                    }
                                                    accessibilityRole="button"
                                                    accessibilityLabel="Continue"
                                                    className={`w-full h-[52px] rounded-full items-center justify-center ${
                                                        canContinueRecipient
                                                            ? 'bg-[#0F4C0F] active:opacity-85'
                                                            : 'bg-[#89A589]'
                                                    }`}
                                                >
                                                    <Text className="font-inter-medium text-base text-white">
                                                        Continue
                                                    </Text>
                                                </Pressable>
                                            </View>
                                        </>
                                    )}
                                </>
                            )}
                        </View>
                    </View>

                    {/* Numeric Keypad for Bank Account Number */}
                    {!isSpikeTag && !isBankPickerOpen ? (
                        <View
                            className="bg-[#E5E7EB]"
                            style={{ paddingBottom: Math.max(insets.bottom, 8) }}
                        >
                            <PinKeypad
                                onDigitPress={handleAccountDigit}
                                onDeletePress={handleAccountDelete}
                            />
                        </View>
                    ) : null}
                </KeyboardAvoidingView>
            ) : null}

            {/* STEP 2: AMOUNT */}
            {step === 'amount' ? (
                <View className="flex-1 justify-between">
                    <View className="flex-1">
                        {/* Recipient Summary */}
                        <Pressable
                            onPress={() => {
                                Keyboard.dismiss();
                                setIsRemarkFocused(false);
                            }}
                            className="px-5 pt-2 pb-5 border-b border-[#ECECEE]"
                        >
                            <View className="flex-row items-center gap-3.5">
                                <RecipientAvatar
                                    initials={recipientAvatar.initials}
                                    bgColor={recipientAvatar.bgColor}
                                    textColor={recipientAvatar.textColor}
                                    avatar={recipientAvatar.avatar}
                                    bank={activeRecipientBadge}
                                    size={46}
                                />
                                <View className="flex-1">
                                    <Text className="font-figtree-bold text-[17px] text-text-black">
                                        {accountName}
                                    </Text>
                                    <Text className="font-inter-regular text-[14px] text-text-body mt-0.5">
                                        {activeRecipientSubtitle}
                                    </Text>
                                </View>
                            </View>

                            {/* Amount Display */}
                            <View className="mt-6 flex-row items-baseline">
                                <Text className="font-figtree-bold text-[44px] leading-[52px] text-text-black">
                                    ₦
                                </Text>
                                <Text
                                    className={`font-figtree-bold text-[44px] leading-[52px] tracking-[-1px] ${
                                        numericAmount > 0
                                            ? 'text-text-black'
                                            : 'text-[#A1A1AA]'
                                    }`}
                                >
                                    {amountParts.whole}
                                </Text>
                                <Text className="font-figtree-bold text-[44px] leading-[52px] text-[#A1A1AA]">
                                    {amountParts.fraction}
                                </Text>
                            </View>

                            {/* Available Balance */}
                            <Text className="font-inter-regular text-[14px] text-text-body mt-2">
                                {isInsufficientBalance ? (
                                    <Text className="text-error font-inter-medium">
                                        Exceeds available balance (
                                        {formatNaira(AVAILABLE_WITHDRAW_BALANCE)})
                                    </Text>
                                ) : (
                                    <>
                                        <Text className="font-inter-medium text-text-black">
                                            {formatNaira(
                                                AVAILABLE_WITHDRAW_BALANCE,
                                            )}
                                        </Text>{' '}
                                        available to withdraw
                                    </>
                                )}
                            </Text>
                        </Pressable>

                        {/* Remark & Category */}
                        <View className="px-5 flex-1">
                            <View className="flex-row items-center py-4 border-b border-[#ECECEE]">
                                <Text className="w-[96px] font-inter-medium text-[15px] text-text-black">
                                    Remark
                                </Text>
                                <TextInput
                                    value={remark}
                                    onChangeText={setRemark}
                                    onFocus={() => setIsRemarkFocused(true)}
                                    onBlur={() => setIsRemarkFocused(false)}
                                    placeholder="Write a note (optional)"
                                    placeholderTextColor="#9CA3AF"
                                    returnKeyType="done"
                                    className="flex-1 font-inter-regular text-[15px] text-text-black p-0"
                                />
                            </View>

                            <Pressable
                                onPress={() => {
                                    Keyboard.dismiss();
                                    setIsRemarkFocused(false);
                                    setIsCategorySheetOpen(true);
                                }}
                                className="flex-row items-center py-4 border-b border-[#ECECEE] active:opacity-75"
                            >
                                <Text className="w-[96px] font-inter-medium text-[15px] text-text-black">
                                    Category
                                </Text>
                                <Text
                                    className={`flex-1 font-inter-regular text-[15px] ${
                                        category
                                            ? 'text-text-black'
                                            : 'text-[#9CA3AF]'
                                    }`}
                                >
                                    {category || 'Select'}
                                </Text>
                                <SymbolView
                                    name={{
                                        ios: 'chevron.down',
                                        android: 'keyboard_arrow_down',
                                        web: 'keyboard_arrow_down',
                                    }}
                                    size={14}
                                    weight="medium"
                                    tintColor="#6E6E73"
                                />
                            </Pressable>

                            {/* Continue to pay CTA */}
                            <View className="mt-auto mb-4">
                                <Pressable
                                    onPress={() => {
                                        Keyboard.dismiss();
                                        setStep('review');
                                    }}
                                    disabled={!canContinueAmount}
                                    accessibilityRole="button"
                                    accessibilityLabel="Continue to pay"
                                    className={`w-full h-[52px] rounded-full items-center justify-center ${
                                        canContinueAmount
                                            ? 'bg-[#0F4C0F] active:opacity-85'
                                            : 'bg-[#89A589]'
                                    }`}
                                >
                                    <Text className="font-inter-medium text-base text-white">
                                        Continue to pay
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>

                    {/* Numeric Keypad (hidden while typing remark) */}
                    {!isRemarkFocused ? (
                        <View
                            className="bg-[#E5E7EB]"
                            style={{ paddingBottom: Math.max(insets.bottom, 8) }}
                        >
                            <PinKeypad
                                onDigitPress={handleAmountDigit}
                                onDeletePress={handleAmountDelete}
                            />
                        </View>
                    ) : null}

                    {/* Category Picker Sheet */}
                    <CustomBottomSheet
                        visible={isCategorySheetOpen}
                        onClose={() => setIsCategorySheetOpen(false)}
                        title="Select category"
                        maxHeight="65%"
                        scrollable
                    >
                        <View className="pt-2">
                            {TRANSFER_CATEGORIES.map((item) => {
                                const isSelected = category === item;
                                return (
                                    <Pressable
                                        key={item}
                                        onPress={() => {
                                            setCategory(item);
                                            setIsCategorySheetOpen(false);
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
                                            {item}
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

            {/* STEP 3: REVIEW AND SEND */}
            {step === 'review' ? (
                <View
                    className="flex-1 justify-between"
                    style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingHorizontal: 20,
                            paddingTop: 18,
                            paddingBottom: 24,
                        }}
                    >
                        {/* Recipient Header */}
                        <View className="items-center">
                            <RecipientAvatar
                                initials={recipientAvatar.initials}
                                bgColor={recipientAvatar.bgColor}
                                textColor={recipientAvatar.textColor}
                                avatar={recipientAvatar.avatar}
                                bank={activeRecipientBadge}
                                size={66}
                            />
                            <Text className="font-inter-regular text-[15px] text-text-body mt-4">
                                Send to{' '}
                                <Text className="font-figtree-bold text-text-black">
                                    {accountName}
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

                        {/* Details Breakdown */}
                        <View className="mt-8">
                            {isSpikeTag ? (
                                <ReviewRow
                                    label="SPIKE tag"
                                    value={`@${spikeTag.replace(/^@+/, '')}`}
                                />
                            ) : (
                                <>
                                    <ReviewRow
                                        label="Account No."
                                        value={accountNumber}
                                    />
                                    <ReviewRow
                                        label="Bank name"
                                        value={selectedBank?.name ?? '—'}
                                    />
                                </>
                            )}
                            <ReviewRow label="From" value="Everyday wallet" />
                            <View className="flex-row items-center justify-between py-4 border-b border-[#ECECEE]">
                                <Text className="font-inter-regular text-[15px] text-text-body">
                                    Arrives
                                </Text>
                                <View className="flex-row items-center gap-1">
                                    <SymbolView
                                        name={{
                                            ios: 'bolt.fill',
                                            android: 'bolt',
                                            web: 'bolt',
                                        }}
                                        size={14}
                                        tintColor="#16A34A"
                                    />
                                    <Text className="font-inter-medium text-[15px] text-[#16A34A]">
                                        Instantly
                                    </Text>
                                </View>
                            </View>
                            {remark.trim() ? (
                                <ReviewRow
                                    label="Remark"
                                    value={remark.trim()}
                                />
                            ) : null}
                            <ReviewRow
                                label="Stamp duty"
                                value={formatNaira(stampDuty)}
                            />
                            <ReviewRow
                                label="Total to be deducted"
                                value={formatNaira(totalDeducted)}
                                isLast
                            />
                        </View>
                    </ScrollView>

                    {/* Send money CTA */}
                    <View className="px-5 pt-2">
                        <Pressable
                            onPress={() => setShowAuthorizeModal(true)}
                            accessibilityRole="button"
                            accessibilityLabel="Send money"
                            className="w-full h-[54px] rounded-full bg-[#0F4C0F] items-center justify-center active:opacity-85"
                        >
                            <Text className="font-inter-medium text-base text-white">
                                Send money
                            </Text>
                        </Pressable>
                    </View>

                    <AuthorizeTransferModal
                        visible={showAuthorizeModal}
                        onClose={() => setShowAuthorizeModal(false)}
                        onAuthorized={handleAuthorized}
                    />
                </View>
            ) : null}
        </View>
    );
}

function HighlightedTag({ tag, query }: { tag: string; query: string }) {
    const cleanQuery = query.replace(/^@+/, '').trim();
    if (!cleanQuery) {
        return (
            <Text className="font-inter-medium text-[15px] text-text-black">
                {tag}
            </Text>
        );
    }

    const lowerTag = tag.toLowerCase();
    const lowerQuery = cleanQuery.toLowerCase();
    const matchIndex = lowerTag.indexOf(lowerQuery);

    if (matchIndex === -1) {
        return (
            <Text className="font-inter-medium text-[15px] text-[#8E8E93]">
                {tag}
            </Text>
        );
    }

    const before = tag.slice(0, matchIndex);
    const match = tag.slice(matchIndex, matchIndex + cleanQuery.length);
    const after = tag.slice(matchIndex + cleanQuery.length);

    return (
        <Text className="font-inter-medium text-[15px] text-[#8E8E93]">
            {before}
            <Text className="font-figtree-bold text-text-black">{match}</Text>
            {after}
        </Text>
    );
}

function ReviewRow({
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
