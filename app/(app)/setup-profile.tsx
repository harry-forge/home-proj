import React, { useState, useRef, useEffect } from 'react';
import {
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    Animated,
    Alert,
    View,
} from 'react-native';
import { Input } from '@rneui/themed';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useSession } from '../../contexts/SessionContext';

export default function SetupProfile() {
    const router = useRouter();
    const { setProfile } = useSession();
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [loading, setLoading] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    }, [fadeAnim]);

    const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
    const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();

    async function saveProfile() {
        if (!fullName || !username) {
            Alert.alert('Please provide a display name and username');
            return;
        }

        setLoading(true);
        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                Alert.alert('No authenticated user found.');
                setLoading(false);
                return;
            }

            // Try to upsert into a `profiles` table (common pattern).
            const { error } = await supabase.from('profiles').upsert({
                id: user.id,
                full_name: fullName,
                username: username,
                avatar_url: avatarUrl || null,
                updated_at: new Date().toISOString(),
            });

            if (error) {
                Alert.alert('Profile save error', error.message);
            } else {
                // Re-fetch the profile row to ensure the server has the value and update context
                const { data: profileData, error: fetchErr } = await supabase
                    .from('profiles')
                    .select('username, website')
                    .eq('id', user.id)
                    .single();

                console.debug('setup-profile: fetched profileData, fetchErr ->', profileData, fetchErr);

                if (!fetchErr && profileData) {
                    try {
                        setProfile(profileData);
                        console.debug('setup-profile: setProfile(profileData)');
                    } catch (err) {
                        console.warn('setProfile warning', err);
                    }
                } else {
                    // Fallback: set a minimal profile locally so HomePage doesn't redirect
                    try {
                        setProfile({ username, website: null });
                        console.debug('setup-profile: setProfile(fallback)');
                    } catch (err) {
                        console.warn('setProfile fallback warning', err);
                    }
                }

                Alert.alert('Profile saved');
            }

            // Give React state a moment to propagate so HomePage won't see a stale profile and redirect back
            await new Promise((res) => setTimeout(res, 80));

            // Navigate to the app group root where HomePage will render
            router.replace('/(app)');
        } catch (err: any) {
            Alert.alert('Unexpected error', err?.message || String(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <LinearGradient colors={['#4c1d95', '#11998e']} style={styles.root}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }] }>
                    <View style={styles.header}>
                        <Text style={styles.title}>Set up your profile</Text>
                        <Text style={styles.subtitle}>A few details to personalize your account</Text>
                    </View>

                    <Input
                        value={fullName}
                        onChangeText={setFullName}
                        placeholder="Full name"
                        placeholderTextColor="#e6eef5"
                        inputContainerStyle={styles.inputContainer}
                        inputStyle={styles.inputText}
                        leftIcon={{ name: 'user', type: 'feather', color: '#fff' }}
                        containerStyle={styles.inputWrapper}
                    />

                    <Input
                        value={username}
                        onChangeText={setUsername}
                        placeholder="Username"
                        placeholderTextColor="#e6eef5"
                        inputContainerStyle={styles.inputContainer}
                        inputStyle={styles.inputText}
                        leftIcon={{ name: 'at-sign', type: 'feather', color: '#fff' }}
                        containerStyle={styles.inputWrapper}
                    />

                    <Input
                        value={avatarUrl}
                        onChangeText={setAvatarUrl}
                        placeholder="Avatar URL (optional)"
                        placeholderTextColor="#e6eef5"
                        inputContainerStyle={styles.inputContainer}
                        inputStyle={styles.inputText}
                        leftIcon={{ name: 'image', type: 'feather', color: '#fff' }}
                        containerStyle={styles.inputWrapper}
                    />

                    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                        <TouchableOpacity onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={saveProfile} disabled={loading} activeOpacity={0.9} style={styles.buttonWrapper}>
                            <LinearGradient colors={['#7b61ff', '#4ade80']} start={[0, 0]} end={[1, 1]} style={styles.button}>
                                <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Profile'}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                </Animated.View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    formContainer: {
        width: '100%',
        maxWidth: 640,
        padding: 28,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 6,
    },
    header: { marginBottom: 12 },
    title: { fontSize: 26, fontWeight: '700', color: '#fff', textAlign: 'center' },
    subtitle: { fontSize: 14, color: '#e6eef5', textAlign: 'center', marginTop: 6 },
    inputWrapper: { marginTop: 10 },
    inputContainer: {
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.04)',
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    inputText: { color: '#fff' },
    buttonWrapper: { marginTop: 16, borderRadius: 12 },
    button: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
