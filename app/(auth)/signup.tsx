import React, { useState, useRef, useEffect } from 'react';
import {
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    Animated,
    Alert,
} from 'react-native';
import { Input } from '@rneui/themed';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function SignUp() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    }, [fadeAnim]);

    const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
    const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();

    async function signUpWithEmail() {
        if (!email || !password) {
            Alert.alert('Please enter email and password');
            return;
        }

        setLoading(true);
        try {
            const { data: signUpData, error } = await supabase.auth.signUp({ email, password });
            if (error) {
                Alert.alert('Sign up error', error.message);
                return;
            }

            // If Supabase returns a user object immediately, go to setup-profile.
            if (signUpData?.user) {
                router.replace('/setup-profile');
                return;
            }

            // Otherwise, likely email confirmation required.
            Alert.alert('Check your email', 'We sent a confirmation link — please verify your email before signing in.');
            router.push('/login');
        } catch (err: any) {
            Alert.alert('Unexpected error', err?.message || String(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <LinearGradient colors={['#4c1d95', '#11998e']} style={styles.root}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join us — it only takes a minute</Text>

                    <Input
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email"
                        autoCapitalize="none"
                        placeholderTextColor="#e6eef5"
                        inputContainerStyle={styles.inputContainer}
                        inputStyle={styles.inputText}
                        leftIcon={{ name: 'email', type: 'material', color: '#fff' }}
                        keyboardType="email-address"
                        containerStyle={styles.inputWrapper}
                    />

                    <Input
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Password"
                        autoCapitalize="none"
                        secureTextEntry={!showPassword}
                        placeholderTextColor="#e6eef5"
                        inputContainerStyle={styles.inputContainer}
                        inputStyle={styles.inputText}
                        leftIcon={{ name: 'lock', type: 'material', color: '#fff' }}
                        rightIcon={{ name: showPassword ? 'eye-off' : 'eye', type: 'feather', color: '#fff', onPress: () => setShowPassword(s => !s) }}
                        containerStyle={styles.inputWrapper}
                    />

                    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                        <TouchableOpacity
                            onPressIn={handlePressIn}
                            onPressOut={handlePressOut}
                            onPress={signUpWithEmail}
                            disabled={loading}
                            activeOpacity={0.9}
                            style={styles.buttonWrapper}
                        >
                            <LinearGradient colors={['#7b61ff', '#4ade80']} start={[0, 0]} end={[1, 1]} style={styles.button}>
                                <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Sign Up'}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>

                    <Link href="/login" style={styles.link}>
                        Already have an account? <Text style={styles.linkAction}>Sign in</Text>
                    </Link>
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
        maxWidth: 420,
        padding: 28,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 6,
    },
    title: { fontSize: 28, fontWeight: '700', color: '#fff', textAlign: 'center' },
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
    button: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    link: { marginTop: 14, alignSelf: 'center' },
    linkAction: { color: '#ffd166', fontWeight: '600' },
});
