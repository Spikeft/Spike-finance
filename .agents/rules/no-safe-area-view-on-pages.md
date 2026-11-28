---
trigger: always_on
description: Do not wrap new mobile app pages with SafeAreaView
---

# Do Not Wrap New Pages with SafeAreaView

When creating new pages/screens in the mobile app (`apps/Spike/src/app/**`):

- **Do NOT wrap** new page components with `<SafeAreaView>` (from `react-native-safe-area-context` or `react-native`).
- Safe area handling is already managed at the root layout level (`apps/Spike/src/app/_layout.tsx`).
- Use standard `<View>` (or `<KeyboardAvoidingView>` / `<ScrollView>` as needed) with Uniwind `className` utilities for page layout and top/bottom spacing.
