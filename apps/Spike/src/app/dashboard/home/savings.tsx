import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CreateSavingPlanModal from '@/components/savings/create-saving-plan-modal';

interface ChallengeItem {
  id: string;
  title: string;
  schedule: string;
  image?: ImageSource;
  emoji?: string;
}

interface PresetPlanItem {
  id: string;
  title: string;
  type: 'Goal' | 'Vault';
  rate: string;
  image: ImageSource;
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'christmas-sprint',
    title: 'Christmas sprint',
    schedule: '4 weeks · 24 Dec',
    image: require('@/assets/images/home/plan-christmas-budget.png'),
  },
  {
    id: '52-week-challenge',
    title: '52-week challenge',
    schedule: '24 Nov, 2027',
    emoji: '📅',
  },
];

const PRESET_PLANS: PresetPlanItem[] = [
  {
    id: 'home-setup',
    title: 'Home Setup',
    type: 'Goal',
    rate: '10%',
    image: require('@/assets/images/home/plan-home-setup.png'),
  },
  {
    id: 'wedding-fund',
    title: 'Wedding Fund',
    type: 'Vault',
    rate: '8%',
    image: require('@/assets/images/home/plan-wedding-fund.png'),
  },
  {
    id: 'professional-course',
    title: 'Professional Course',
    type: 'Goal',
    rate: '10%',
    image: require('@/assets/images/home/plan-professional-course.png'),
  },
  {
    id: 'christmas-budget',
    title: 'Christmas Budget',
    type: 'Goal',
    rate: '10%',
    image: require('@/assets/images/home/plan-christmas-budget.png'),
  },
];

function formatNairaParts(amount: number): { whole: string; decimals: string } {
  const fixed = amount.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return {
    whole: `₦${formattedInt}`,
    decimals: decPart,
  };
}

export default function SavingsScreen() {
  const insets = useSafeAreaInsets();
  const [showCreatePlanModal, setShowCreatePlanModal] = useState(false);
  const totalSaved = 0;
  const isZero = totalSaved === 0;
  const savedParts = formatNairaParts(totalSaved);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <CreateSavingPlanModal
        visible={showCreatePlanModal}
        onClose={() => setShowCreatePlanModal(false)}
        onSelectFlexibleGoal={() => router.push('/dashboard/savings/create-goal')}
        onSelectFixedSaving={() => router.push('/dashboard/savings/create-goal')}
      />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Savings</Text>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setShowCreatePlanModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Create a plan"
            style={({ pressed }) => [styles.createButton, pressed && styles.pressed]}
          >
            <Text style={styles.createButtonText}>Create a plan</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Savings streak"
            style={({ pressed }) => [styles.streakButton, pressed && styles.pressed]}
          >
            <SymbolView
              name={{
                ios: 'flame.fill',
                android: 'local_fire_department',
                web: 'local_fire_department',
              }}
              size={17}
              tintColor="#71717A"
            />
          </Pressable>
        </View>
      </View>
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


        {/* Total Saved Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.summaryLabel}>Total saved</Text>
          {isZero ? (
            <Text style={styles.zeroAmount}>₦0.00</Text>
          ) : (
            <View style={styles.amountContainer}>
              <Text style={styles.amountWhole}>{savedParts.whole}</Text>
              <Text style={styles.amountDot}>.</Text>
              <Text style={styles.amountDecimals}>{savedParts.decimals}</Text>
            </View>
          )}
          <Text style={styles.summarySubtitle}>
            Your first plan starts earning interest daily.
          </Text>
        </View>

        {/* Pick how you save */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Image
              source={require('@/assets/images/home/icon-spa.svg')}
              contentFit="contain"
              style={styles.sectionIcon}
            />
            <Text style={styles.sectionTitle}>Pick how you save</Text>
          </View>

          <View style={styles.planTypesRow}>
            <Pressable
              onPress={() => router.push('/dashboard/savings/create-goal')}
              accessibilityRole="button"
              accessibilityLabel="Goal, 10% per annum. Save toward a target, withdraw anytime."
              style={({ pressed }) => [
                styles.planTypeCard,
                styles.goalCard,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cardTopRow}>
                <Text style={styles.planTypeEmoji}>🎯</Text>
                <SymbolView
                  name={{
                    ios: 'chevron.right',
                    android: 'chevron_right',
                    web: 'chevron_right',
                  }}
                  size={13}
                  weight="semibold"
                  tintColor="#166534"
                />
              </View>

              <View style={styles.planTypeBody}>
                <Text style={styles.goalTitle}>Goal</Text>
                <View style={styles.rateRow}>
                  <Text style={styles.goalRate}>10%</Text>
                  <Text style={styles.goalRateUnit}>p.a.</Text>
                </View>
                <Text style={styles.goalDescription}>
                  {'Save toward a target,\nWithdraw anytime.'}
                </Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Vault, 16% per annum. Lock it for a set time, earn more."
              style={({ pressed }) => [
                styles.planTypeCard,
                styles.vaultCard,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cardTopRow}>
                <Text style={styles.planTypeEmoji}>🔐</Text>
                <SymbolView
                  name={{
                    ios: 'chevron.right',
                    android: 'chevron_right',
                    web: 'chevron_right',
                  }}
                  size={13}
                  weight="semibold"
                  tintColor="#6B21A8"
                />
              </View>

              <View style={styles.planTypeBody}>
                <Text style={styles.vaultTitle}>Vault</Text>
                <View style={styles.rateRow}>
                  <Text style={styles.vaultRate}>16%</Text>
                  <Text style={styles.vaultRateUnit}>p.a.</Text>
                </View>
                <Text style={styles.vaultDescription}>
                  {'Lock it for a set time,\nEarn more.'}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Try a challenge */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <SymbolView
              name={{
                ios: 'calendar',
                android: 'calendar_today',
                web: 'calendar_today',
              }}
              size={16}
              tintColor="#71717A"
            />
            <Text style={styles.sectionTitle}>Try a challenge</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {CHALLENGES.map((challenge) => (
              <Pressable
                key={challenge.id}
                accessibilityRole="button"
                accessibilityLabel={`${challenge.title}, ${challenge.schedule}`}
                style={({ pressed }) => [styles.challengeCard, pressed && styles.cardPressed]}
              >
                <View style={styles.cardTopRow}>
                  {challenge.image ? (
                    <Image
                      source={challenge.image}
                      contentFit="contain"
                      style={styles.cardImage}
                    />
                  ) : (
                    <Text style={styles.challengeEmoji}>{challenge.emoji}</Text>
                  )}
                  <SymbolView
                    name={{
                      ios: 'chevron.right',
                      android: 'chevron_right',
                      web: 'chevron_right',
                    }}
                    size={13}
                    weight="semibold"
                    tintColor="#71717A"
                  />
                </View>

                <View style={styles.challengeDetails}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {challenge.title}
                  </Text>
                  <View style={styles.scheduleRow}>
                    <SymbolView
                      name={{
                        ios: 'calendar',
                        android: 'calendar_today',
                        web: 'calendar_today',
                      }}
                      size={12}
                      tintColor="#71717A"
                    />
                    <Text style={styles.scheduleText} numberOfLines={1}>
                      {challenge.schedule}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Save for something */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <Image
                source={require('@/assets/images/home/icon-spa.svg')}
                contentFit="contain"
                style={styles.sectionIcon}
              />
              <Text style={styles.sectionTitle}>Save for something</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="See all saving presets"
              hitSlop={8}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.seeAllText}>See all</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {PRESET_PLANS.map((plan) => (
              <Pressable
                key={plan.id}
                accessibilityRole="button"
                accessibilityLabel={`${plan.title}, ${plan.type} ${plan.rate}`}
                style={({ pressed }) => [styles.presetCard, pressed && styles.cardPressed]}
              >
                <View style={styles.presetImageContainer}>
                  <Image
                    source={plan.image}
                    contentFit="contain"
                    style={styles.cardImage}
                  />
                </View>

                <View style={styles.presetDetails}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {plan.title}
                  </Text>
                  <Text
                    style={[
                      styles.presetMeta,
                      plan.type === 'Goal' ? styles.presetMetaGoal : styles.presetMetaVault,
                    ]}
                  >
                    {plan.type} · {plan.rate}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: 70
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontFamily: 'Figtree-Bold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: '#18181B',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  createButton: {
    backgroundColor: '#0C490C',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    fontFamily: 'Figtree-Medium',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: -0.1,
    color: '#FFFFFF',
  },
  streakButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E4E4E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summarySection: {
    paddingHorizontal: 20,
    marginTop: 28,
    gap: 6,
  },
  summaryLabel: {
    fontFamily: 'Figtree-Medium',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: '#52525B',
  },
  zeroAmount: {
    fontFamily: 'Figtree-Bold',
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -0.88,
    color: 'rgba(24, 24, 27, 0.4)',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  amountWhole: {
    fontFamily: 'Figtree-Bold',
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -0.88,
    color: '#18181B',
  },
  amountDot: {
    fontFamily: 'Figtree-Bold',
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.44,
    color: 'rgba(113, 113, 122, 0.7)',
  },
  amountDecimals: {
    fontFamily: 'Figtree-Bold',
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.44,
    color: 'rgba(113, 113, 122, 0.6)',
  },
  summarySubtitle: {
    fontFamily: 'Inter_18pt-Regular',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.14,
    color: '#71717A',
  },
  section: {
    marginTop: 28,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionIcon: {
    width: 18,
    height: 18,
  },
  sectionTitle: {
    fontFamily: 'Figtree-Medium',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: '#52525B',
  },
  seeAllText: {
    fontFamily: 'Figtree-Medium',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.14,
    color: '#0C490C',
  },
  planTypesRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  planTypeCard: {
    flex: 1,
    borderRadius: 20,
    padding: 14,
    justifyContent: 'space-between',
    minHeight: 174,
  },
  goalCard: {
    backgroundColor: '#C9F9CC',
  },
  vaultCard: {
    backgroundColor: '#EFE4FF',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  planTypeEmoji: {
    fontSize: 32,
    lineHeight: 36,
  },
  planTypeBody: {
    marginTop: 12,
    gap: 2,
  },
  goalTitle: {
    fontFamily: 'Figtree-Bold',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: '#14532D',
  },
  vaultTitle: {
    fontFamily: 'Figtree-Bold',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: '#6B21A8',
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 2,
  },
  goalRate: {
    fontFamily: 'Figtree-Bold',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: '#14532D',
  },
  goalRateUnit: {
    fontFamily: 'Figtree-Medium',
    fontSize: 13,
    lineHeight: 16,
    color: '#14532D',
  },
  vaultRate: {
    fontFamily: 'Figtree-Bold',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: '#6B21A8',
  },
  vaultRateUnit: {
    fontFamily: 'Figtree-Medium',
    fontSize: 13,
    lineHeight: 16,
    color: '#6B21A8',
  },
  goalDescription: {
    fontFamily: 'Inter_18pt-Regular',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.12,
    color: '#166534',
    marginTop: 6,
  },
  vaultDescription: {
    fontFamily: 'Inter_18pt-Regular',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.12,
    color: '#6B21A8',
    marginTop: 6,
  },
  horizontalList: {
    paddingHorizontal: 20,
    gap: 10,
    paddingVertical: 2,
  },
  challengeCard: {
    width: 196,
    minHeight: 136,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    padding: 16,
    justifyContent: 'space-between',
  },
  cardImage: {
    width: 42,
    height: 42,
  },
  challengeEmoji: {
    fontSize: 34,
    lineHeight: 40,
  },
  challengeDetails: {
    gap: 4,
    marginTop: 14,
  },
  cardTitle: {
    fontFamily: 'Figtree-Bold',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: '#18181B',
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  scheduleText: {
    fontFamily: 'Inter_18pt-Regular',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.12,
    color: '#71717A',
  },
  presetCard: {
    width: 176,
    minHeight: 136,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    padding: 16,
    justifyContent: 'space-between',
  },
  presetImageContainer: {
    height: 42,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  presetDetails: {
    gap: 3,
    marginTop: 14,
  },
  presetMeta: {
    fontFamily: 'Inter_18pt-Medium',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.12,
  },
  presetMetaGoal: {
    color: '#16A34A',
  },
  presetMetaVault: {
    color: '#7E22CE',
  },
  pressed: {
    opacity: 0.75,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
