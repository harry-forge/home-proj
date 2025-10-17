// app/(auth)/_layout.tsx
import React from 'react';
import { Stack } from 'expo-router';

// This is the layout for the (auth) group
export default function AuthLayout() {
    return (
        <Stack>
            {/* We'll have two screens in this stack: login and signup */}
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="signup" options={{ headerShown: false }} />
        </Stack>
    );
}