import '../../global.css'
import { useEffect, useRef } from 'react';
import { DarkTheme, DefaultTheme, type Href, Stack, ThemeProvider, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from 'react-native-toastify-expo';
import OtaUpdateGate from '@/components/ota/OtaUpdateModal';
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEY } from '@/constants/storage-keys';
import { useActiveUserState } from '@/states/active-user-state';
import { setUnauthorizedHandler } from '@/services/httpService';


// import { AnimatedSplashOverlay } from '@/components/animated-icon';
// import AppTabs from '@/components/app-tabs';

const queryClient = new QueryClient();

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
    // css variable
    const colorScheme = useColorScheme();
    const [fontsLoaded, fontError] = useFonts({
        'Figtree-Light': require('../../assets/fonts/Figtree-Light.ttf'),
        'Figtree-Regular': require('../../assets/fonts/Figtree-Regular.ttf'),
        'Figtree-Medium': require('../../assets/fonts/Figtree-Medium.ttf'),
        'Figtree-Bold': require('../../assets/fonts/Figtree-Bold.ttf'),
        'Inter_18pt-Regular': require('../../assets/fonts/Inter_18pt-Regular.ttf'),
        'Inter_18pt-Medium': require('../../assets/fonts/Inter_18pt-Medium.ttf'),
    });

    const hasCheckedInitialAuth = useRef(false);
    const isLoggedIn = useActiveUserState((state) => state.isLoggedIn);
    const user = useActiveUserState((state) => state.user);
    const hasHydrated = useActiveUserState((state) => state.hasHydrated);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            if (router.canDismiss()) {
                router.dismissAll();
            }
            router.replace('/auth/login');
        });
        return () => setUnauthorizedHandler(null);
    }, []);

    useEffect(() => {
        if (!fontsLoaded && !fontError) return;
        if (!hasHydrated) return;

        if (!hasCheckedInitialAuth.current) {
            hasCheckedInitialAuth.current = true;
            const refreshToken = SecureStore.getItem(STORAGE_KEY.REFRESH_TOKEN);
            const token = SecureStore.getItem(STORAGE_KEY.TOKEN);

            if (isLoggedIn && user && (refreshToken || token)) {
                if (!user.firstName && !user.lastName && !user.bvn && !user.NIN) {
                    router.replace('/auth/onboarding');
                } else {
                    router.replace('/auth/verify-pin' as Href);
                }
            }
        }

        void SplashScreen.hideAsync().catch(() => { });
    }, [fontsLoaded, fontError, hasHydrated, isLoggedIn, user]);

    if (!fontsLoaded && !fontError) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                <ToastProvider>
                    <QueryClientProvider client={queryClient}>
                        <SafeAreaView edges={['left', 'right']} style={{ width: '100%', height: '100%', backgroundColor: 'white' }}>
                            <Stack screenOptions={{ headerShown: false }}>
                            <Stack.Screen
                                name="dashboard/home"
                                options={{ gestureEnabled: false }}
                            />
                            <Stack.Screen
                                name="auth/onboarding"
                                options={{ gestureEnabled: false }}
                            />
                            <Stack.Screen
                                name="auth/verify-pin"
                                options={{ gestureEnabled: false }}
                            />
                        </Stack>
                            <OtaUpdateGate />
                        </SafeAreaView>
                    </QueryClientProvider>
                </ToastProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}