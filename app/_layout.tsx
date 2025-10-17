// app/_layout.tsx
import React, { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { SessionProvider } from '@/contexts/SessionProvider';
import { useSession } from '@/contexts/SessionContext';
// This new component is now a "child" of SessionProvider
// so it can safely use the session.
function Main() {
    // 1. Get the session and loading state from our new context
    const { session, loading } = useSession();

    // 2. This is the same redirect logic as before
    useEffect(() => {
        if (loading) return; // Wait for the session to load

        if (!session) {
            // If no session, send to the (auth) group
            router.replace('/(auth)/login');
        } else {
            // If there is a session, send to the (app) group
            router.replace('/(app)');
        }
    }, [session, loading]); // Re-run when session or loading changes

    // 3. Render the navigator
    //    This navigator contains all our app's screens
    return (
        <Stack>
            <Stack.Screen name="index" options={{ title: 'Loading...' }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
    );
}

// This is the root layout
export default function RootLayout() {
    // Wrap the entire app in the SessionProvider to "broadcast" the session
    return (
        <SessionProvider>
            <Main />
        </SessionProvider>
    );
}