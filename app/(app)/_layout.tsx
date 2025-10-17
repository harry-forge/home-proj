// app/(app)/_layout.tsx
import React from 'react';
import { Stack, Link } from 'expo-router';
import { Pressable } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
// No context needed here, the children will use it!

export default function AppLayout() {
    return (
        <Stack>
            {/* This is the Home Page screen */}
            <Stack.Screen
                name="index"
                options={{
                    title: 'Home',
                    headerRight: () => (
                        <Link href="/(app)/account" asChild>
                            <Pressable>
                                {({ pressed }) => (
                                    <FontAwesome
                                        name="user"
                                        size={25}
                                        color="blue"
                                        style={{ marginRight: 15, opacity: pressed ? 0.5 : 1 }}
                                    />
                                )}
                            </Pressable>
                        </Link>
                    ),
                }}
            />

            {/* This is the Account Page screen */}
            <Stack.Screen name="account" options={{ title: 'My Account' }} />

            {/* ADD THIS NEW SCREEN 👇 */}
            <Stack.Screen
                name="setup-profile"
                options={{ title: 'Set Up Your Profile', headerShown: false }}
            />
        </Stack>
    );
}