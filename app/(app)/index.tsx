// app/(app)/index.tsx
import { Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { useSession } from '../../contexts/SessionContext';
import { router } from 'expo-router';

export default function HomePage() {
    // Get the profile and loading state from our context
    const { profile, loading } = useSession();

    // This useEffect will run when loading or profile changes
    useEffect(() => {
        if (loading) return; // Wait until we're done loading

        // Add a slightly longer delay to avoid races right after profile updates
        const t = setTimeout(() => {
            // If we're NOT loading and the user has NO username
            if (!profile?.username) {
                // Redirect them to the setup-profile page
                router.replace('/(app)/setup-profile');
            }
        }, 400);

        return () => clearTimeout(t);
    }, [loading, profile]); // Dependencies

    // This is shown *only* if the user has a username
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 24 }}>Welcome to the Home Page!</Text>
        </View>
    );
}