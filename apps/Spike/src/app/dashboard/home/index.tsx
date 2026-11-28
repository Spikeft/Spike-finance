import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getLocalAuthentication } from '@/utils/local-auth';

import { ActionButtonsRow } from '@/components/home/ActionButtonsRow';
import { BalanceSummary } from '@/components/home/BalanceSummary';
import { HomeHeader } from '@/components/home/HomeHeader';
import { ProfileCompletionCard } from '@/components/home/ProfileCompletionCard';
import { SavingPlansSection } from '@/components/home/SavingPlansSection';
import {
  DEFAULT_TRANSACTIONS,
  TransactionsSection,
} from '@/components/home/TransactionsSection';
import { STORAGE_KEY } from '@/constants/storage-keys';
import { useActiveUserState } from '@/states/active-user-state';
import BankTransferModal from '@/components/home/modals/bank-transfer-modal';
import EnableBiometricModal from '@/components/home/modals/enable-biometric-modal';
import RecieveMoneyModal from '@/components/home/modals/recieve-money-modal';
import TransferMoneyModal from '@/components/home/modals/transfer-money-modal';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const user = useActiveUserState((state) => state.user);

  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);
  const [showRecieveMoneyModal, setShowRecieveMoneyModal] = useState(false);
  const [showTransferMoneyModal, setShowTransferMoneyModal] = useState(false);
  const [showBankTransferModal, setShowBankTransferModal] = useState(false);
  const [showBiometricModal, setShowBiometricModal] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const checkBiometricPrompt = async () => {
      const LocalAuthentication = getLocalAuthentication();
      if (!LocalAuthentication) return;

      const isAlreadyEnabled =
        SecureStore.getItem(STORAGE_KEY.BIOMETRIC_ENABLED) === 'true';
      const isDismissed =
        SecureStore.getItem(STORAGE_KEY.BIOMETRIC_PROMPT_DISMISSED) === 'true';

      if (isAlreadyEnabled || isDismissed) return;

      const [hasHardware, isEnrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync().catch(() => false),
        LocalAuthentication.isEnrolledAsync().catch(() => false),
      ]);

      if (isMounted && hasHardware && isEnrolled) {
        timer = setTimeout(() => {
          if (isMounted) setShowBiometricModal(true);
        }, 400);
      }
    };

    void checkBiometricPrompt();

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const firstName = user?.firstName?.trim() || 'Zara';

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <HomeHeader firstName={firstName} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingBottom: Math.max(insets.bottom, 20) + 96,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >

        <BalanceSummary
          totalBalance={804990.89}
          withdrawableBalance={80950.91}
          isBalanceHidden={isBalanceHidden}
          onToggleBalanceVisibility={() => setIsBalanceHidden((prev) => !prev)}
        />

        <RecieveMoneyModal
          visible={showRecieveMoneyModal}
          height={'70%'}
          onClose={() => setShowRecieveMoneyModal(false)}
          onSelectBankTransfer={() => {
            setTimeout(() => setShowBankTransferModal(true), 260);
          }}
          onSelectSpikeTag={() => {
            router.push('/dashboard/spike-tag');
          }}
        />
        <BankTransferModal
          visible={showBankTransferModal}
          onClose={() => setShowBankTransferModal(false)}
        />
        <EnableBiometricModal
          visible={showBiometricModal}
          onClose={() => setShowBiometricModal(false)}
        />
        <TransferMoneyModal
          visible={showTransferMoneyModal}
          onClose={() => setShowTransferMoneyModal(false)}
          onSelectBankTransfer={() => {
            router.push('/dashboard/transfer/bank');
          }}
          onSelectSpikeTag={() => {
            router.push('/dashboard/transfer/spike-tag');
          }}
        />
        <ActionButtonsRow
          onPressAddMoney={() => setShowRecieveMoneyModal(true)}
          onPressTransfer={() => setShowTransferMoneyModal(true)}
        />

        {showProfileCompletion && (
          <ProfileCompletionCard
            completionPercentage={50}
            onPressContinue={() => setShowProfileCompletion(false)}
          />
        )}

        <SavingPlansSection
          onPressHeader={() => router.navigate('/dashboard/home/savings')}
          onPressPlan={() => router.navigate('/dashboard/home/savings')}
        />

        <TransactionsSection
          onPressHeader={() => router.push('/dashboard/transactions')}
          onPressTransaction={(tx) =>
            router.push({
              pathname: '/dashboard/transactions/[id]',
              params: {
                id: tx.id,
                title: tx.title,
                subtitle: tx.subtitle,
                amount: tx.amount,
                isCredit: String(tx.isCredit),
                status: tx.status,
                kind: tx.kind,
              },
            })
          }
          transactions={DEFAULT_TRANSACTIONS}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: 60
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});
