---
trigger: always_on
description: Enforce Uniwind (className) styling instead of React Native StyleSheet in the Spike mobile app
---

# Use Uniwind Styles Instead of React Native StyleSheet

When styling components or screens in the mobile app (`apps/Spike`):

- **Do NOT use** React Native's `StyleSheet.create(...)` or React Native style objects for layout, colors, spacing, typography, or borders.
- **ALWAYS use Uniwind** (`className` with Tailwind/Uniwind utility classes and theme tokens defined in `apps/Spike/src/global.css`, such as `font-figtree-bold`, `font-inter-regular`, `text-text-black`, `bg-primary`, etc.).
- Only fall back to inline `style={{ ... }}` when a property cannot be expressed as a Uniwind class (for example, dynamic Reanimated `useAnimatedStyle` transforms or `expo-image` `StyleSheet.absoluteFill` / explicit dimensions where required).
