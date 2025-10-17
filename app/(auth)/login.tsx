import React, { useState, useRef, useEffect } from 'react';
import {
    View,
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
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function Login() {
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

    async function signInWithEmail() {
        if (!email || !password) {
            Alert.alert('Please enter email and password');
            return;
        }
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) Alert.alert(error.message);
        setLoading(false);
    }

    return (
        <LinearGradient colors={['#0f2027', '#203a43', '#2c5364']} style={styles.root}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Welcome Back</Text>
                        <Text style={styles.subtitle}>Sign in to continue</Text>
                    </View>

                    <Input
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email"
                        autoCapitalize="none"
                        placeholderTextColor="#cbd5e1"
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
                        placeholderTextColor="#cbd5e1"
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
                            onPress={signInWithEmail}
                            disabled={loading}
                            activeOpacity={0.9}
                            style={styles.buttonWrapper}
                        >
                            <LinearGradient colors={['#ff7e5f', '#ff6b6b']} start={[0, 0]} end={[1, 1]} style={styles.button}>
                                <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Sign In'}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>

                    <Link href="/signup" style={styles.link}>
                        Don&apos;t have an account? <Text style={styles.linkAction}>Sign up</Text>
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
    header: { marginBottom: 12 },
    title: { fontSize: 28, fontWeight: '700', color: '#fff', textAlign: 'center' },
    subtitle: { fontSize: 14, color: '#cbd5e1', textAlign: 'center', marginTop: 6 },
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
