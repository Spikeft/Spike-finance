import { ImageSource } from 'expo-image';

export type BankOption = {
    code: string;
    name: string;
    shortLabel: string;
    bgColor: string;
    textColor: string;
};

export type TransferRecipient = {
    id: string;
    firstName: string;
    fullName: string;
    initials: string;
    accountNumber: string;
    bankCode: string;
    bankLabel?: string;
    spikeTag?: string;
    avatarBgColor: string;
    avatarTextColor: string;
    avatar?: ImageSource;
};

export const SPIKE_BADGE: BankOption = {
    code: 'spike',
    name: 'SPIKE',
    shortLabel: '⚡',
    bgColor: '#38F138',
    textColor: '#0B460B',
};

export const NIGERIAN_BANKS: BankOption[] = [
    {
        code: 'opay',
        name: 'Opay',
        shortLabel: 'O',
        bgColor: '#1DCF9F',
        textColor: '#FFFFFF',
    },
    {
        code: 'palmpay',
        name: 'Palmpay',
        shortLabel: 'P',
        bgColor: '#7C3AED',
        textColor: '#FFFFFF',
    },
    {
        code: 'firstbank',
        name: 'First Bank',
        shortLabel: 'FB',
        bgColor: '#0B2D5C',
        textColor: '#FACC15',
    },
    {
        code: 'access',
        name: 'Access Bank',
        shortLabel: 'AB',
        bgColor: '#F97316',
        textColor: '#FFFFFF',
    },
    {
        code: 'gtbank',
        name: 'GTBank',
        shortLabel: 'GT',
        bgColor: '#EA580C',
        textColor: '#FFFFFF',
    },
    {
        code: 'zenith',
        name: 'Zenith Bank',
        shortLabel: 'Z',
        bgColor: '#DC2626',
        textColor: '#FFFFFF',
    },
    {
        code: 'uba',
        name: 'UBA Bank',
        shortLabel: 'UBA',
        bgColor: '#B91C1C',
        textColor: '#FFFFFF',
    },
    {
        code: 'stanbic',
        name: 'Stanbic Bank',
        shortLabel: 'SB',
        bgColor: '#1D4ED8',
        textColor: '#FFFFFF',
    },
    {
        code: 'alat',
        name: 'ALAT by Wema',
        shortLabel: 'A',
        bgColor: '#9F1239',
        textColor: '#FFFFFF',
    },
    {
        code: 'kuda',
        name: 'Kuda Bank',
        shortLabel: 'K',
        bgColor: '#40196D',
        textColor: '#FFFFFF',
    },
];

export const FAVOURITE_RECIPIENTS: TransferRecipient[] = [
    {
        id: 'fav-emeka',
        firstName: 'Emeka',
        fullName: 'Emeka Okafor',
        initials: 'LP',
        accountNumber: '2048192834',
        bankCode: 'zenith',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
    {
        id: 'fav-anaya',
        firstName: 'Anaya',
        fullName: 'Anaya Nwosu',
        initials: 'AN',
        accountNumber: '2194021289',
        bankCode: 'uba',
        avatarBgColor: '#C4B5FD',
        avatarTextColor: '#3B0764',
    },
    {
        id: 'fav-chinedu',
        firstName: 'Chinedu',
        fullName: 'Chinedu Balogun',
        initials: 'JB',
        accountNumber: '0183840405',
        bankCode: 'firstbank',
        avatarBgColor: '#F3F4F6',
        avatarTextColor: '#18181B',
    },
    {
        id: 'fav-bilqis',
        firstName: 'Bilqis',
        fullName: 'Bilqis Adeyemi',
        initials: 'BA',
        accountNumber: '0234918273',
        bankCode: 'alat',
        avatarBgColor: '#BFDBFE',
        avatarTextColor: '#1E3A8A',
    },
    {
        id: 'fav-zara',
        firstName: 'Zara',
        fullName: 'Zara Ibrahim',
        initials: 'ZI',
        accountNumber: '8091234567',
        bankCode: 'opay',
        avatarBgColor: '#E5E7EB',
        avatarTextColor: '#18181B',
        avatar: require('@/assets/images/home/avatar-zara.svg'),
    },
];

export const ACCOUNT_SUGGESTIONS: TransferRecipient[] = [
    {
        id: 'sug-adanna',
        firstName: 'Adanna',
        fullName: 'Adanna Uzoma',
        initials: 'LP',
        accountNumber: '0183921289',
        bankCode: 'access',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
    {
        id: 'sug-jumai',
        firstName: 'Jumai',
        fullName: 'Jumai Saheed',
        initials: 'LM',
        accountNumber: '0183441289',
        bankCode: 'stanbic',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
    {
        id: 'sug-ebube',
        firstName: 'Ebube',
        fullName: 'Ebube Osaze',
        initials: 'JO',
        accountNumber: '0183771289',
        bankCode: 'uba',
        avatarBgColor: '#BFDBFE',
        avatarTextColor: '#1E3A8A',
    },
    {
        id: 'sug-tomiwa',
        firstName: 'Tomiwa',
        fullName: 'Tomiwa Efosa',
        initials: 'TE',
        accountNumber: '0183840405',
        bankCode: 'firstbank',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
];

export const TRANSFER_CATEGORIES = [
    'Groceries',
    'Food & Dining',
    'Bills & Utilities',
    'Family & Friends',
    'Rent & Housing',
    'Shopping',
    'Transport',
    'Other',
];

export const AVAILABLE_WITHDRAW_BALANCE = 102900.03;

export function getBankByCode(code?: string): BankOption | undefined {
    if (!code) return undefined;
    return NIGERIAN_BANKS.find((bank) => bank.code === code);
}

export function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SP';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function maskAccountNumber(accountNumber: string): string {
    const digits = accountNumber.replace(/\D/g, '');
    if (digits.length <= 4) return digits;
    return `••••${digits.slice(-4)}`;
}

export function formatNaira(amount: number, includeDecimals = true): string {
    return `₦${amount.toLocaleString('en-NG', {
        minimumFractionDigits: includeDecimals ? 2 : 0,
        maximumFractionDigits: includeDecimals ? 2 : 0,
    })}`;
}

export function formatNairaParts(amount: number): {
    whole: string;
    fraction: string;
} {
    const formatted = amount.toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    const [whole, fraction = '00'] = formatted.split('.');
    return { whole, fraction: `.${fraction}` };
}

export function calculateStampDuty(amount: number): number {
    return amount >= 10000 ? 50 : 0;
}

export function resolveAccountName(
    accountNumber: string,
    bankCode: string,
): string {
    const known = [...ACCOUNT_SUGGESTIONS, ...FAVOURITE_RECIPIENTS].find(
        (item) =>
            item.accountNumber === accountNumber && item.bankCode === bankCode,
    );
    if (known) return known.fullName;

    if (accountNumber === '0183840405') return 'Tomiwa Efosa';

    const fallbackNames = [
        'Tomiwa Efosa',
        'Adebayo Ogunleye',
        'Chidinma Eze',
        'Ibrahim Musa',
        'Ngozi Okafor',
    ];
    const hash = accountNumber
        .split('')
        .reduce((acc, ch) => acc + Number(ch || 0), 0);
    return fallbackNames[hash % fallbackNames.length];
}

export const SPIKE_TAG_SUGGESTIONS: TransferRecipient[] = [
    {
        id: 'tag-zaza',
        firstName: 'Tomiwa',
        fullName: 'Tomiwa Efosa',
        initials: 'TE',
        accountNumber: '0183840405',
        bankCode: 'access',
        spikeTag: 'Zaza',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
    {
        id: 'tag-zajeffrey07',
        firstName: 'Odirile',
        fullName: 'Odirile Lindiwe',
        initials: 'OL',
        accountNumber: '0234819201',
        bankCode: 'gtbank',
        spikeTag: 'Zajeffrey07',
        avatarBgColor: '#BFDBFE',
        avatarTextColor: '#1E3A8A',
    },
    {
        id: 'tag-tyleribaza',
        firstName: 'Jalal',
        fullName: 'Jalal Anwar',
        initials: 'JA',
        accountNumber: '0192837465',
        bankCode: 'opay',
        spikeTag: 'tyleribaza',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
    {
        id: 'tag-chinedu',
        firstName: 'Chinedu',
        fullName: 'Chinedu Balogun',
        initials: 'JB',
        accountNumber: '0183840405',
        bankCode: 'firstbank',
        spikeTag: 'chinedu.b',
        avatarBgColor: '#F3F4F6',
        avatarTextColor: '#18181B',
    },
    {
        id: 'tag-bilqis',
        firstName: 'Bilqis',
        fullName: 'Bilqis Adeyemi',
        initials: 'BA',
        accountNumber: '0234918273',
        bankCode: 'alat',
        spikeTag: 'bilqis',
        avatarBgColor: '#BFDBFE',
        avatarTextColor: '#1E3A8A',
    },
];

export const FAVOURITES_DIRECTORY: TransferRecipient[] = [
    {
        id: 'dir-bukola',
        firstName: 'Bukola',
        fullName: 'Bukola Rashidi',
        initials: 'BR',
        accountNumber: '0129387097',
        bankCode: 'access',
        bankLabel: 'Access Bank',
        spikeTag: 'bukola.r',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
    {
        id: 'dir-eniola',
        firstName: 'Eniola',
        fullName: 'Eniola Taiwo',
        initials: 'ET',
        accountNumber: '8092349063',
        bankCode: 'opay',
        bankLabel: 'Moniepoint MFB',
        spikeTag: 'eniola.t',
        avatarBgColor: '#BFDBFE',
        avatarTextColor: '#1E3A8A',
    },
    {
        id: 'dir-ekwueme',
        firstName: 'Ekwueme',
        fullName: 'Ekwueme Kafilat',
        initials: 'EK',
        accountNumber: '8123458560',
        bankCode: 'palmpay',
        bankLabel: 'Palmpay MFB',
        spikeTag: 'ekwueme',
        avatarBgColor: '#E5E7EB',
        avatarTextColor: '#18181B',
    },
    {
        id: 'dir-ismaila',
        firstName: 'Ismaila',
        fullName: 'Ismaila Kemi',
        initials: 'IK',
        accountNumber: '7012345810',
        bankCode: 'opay',
        bankLabel: 'Opay',
        spikeTag: 'ismaila.k',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
    {
        id: 'dir-atinuke',
        firstName: 'Atinuke',
        fullName: 'Atinuke Nkem',
        initials: 'AN',
        accountNumber: '0023457095',
        bankCode: 'stanbic',
        bankLabel: 'Stanbic Bank',
        spikeTag: 'atinuke',
        avatarBgColor: '#FDE68A',
        avatarTextColor: '#78350F',
    },
    {
        id: 'dir-ife',
        firstName: 'Ife',
        fullName: 'Ife Ngozi',
        initials: 'IN',
        accountNumber: '0234563741',
        bankCode: 'alat',
        bankLabel: 'Wema Bank',
        spikeTag: 'ife.ngozi',
        avatarBgColor: '#C4B5FD',
        avatarTextColor: '#3B0764',
    },
    {
        id: 'dir-eze',
        firstName: 'Eze',
        fullName: 'Eze Taiwo',
        initials: 'ET',
        accountNumber: '2045677314',
        bankCode: 'uba',
        bankLabel: 'UBA Bank',
        spikeTag: 'eze.taiwo',
        avatarBgColor: '#FBCFE8',
        avatarTextColor: '#831843',
    },
];

export function resolveSpikeTagName(rawTag: string): string {
    const cleaned = rawTag.replace(/^@+/, '').trim().toLowerCase();
    const match = [...SPIKE_TAG_SUGGESTIONS, ...FAVOURITES_DIRECTORY].find(
        (item) => item.spikeTag?.toLowerCase() === cleaned,
    );
    if (match) return match.fullName;
    if (!cleaned) return '';
    return cleaned
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(' ');
}
