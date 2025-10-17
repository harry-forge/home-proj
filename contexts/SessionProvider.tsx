// contexts/SessionProvider.tsx
import React, { useState, useEffect, PropsWithChildren, useRef } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Profile, SessionContext } from './SessionContext'; // Import Profile

export function SessionProvider({ children }: PropsWithChildren) {
    const [session, setSession] = useState<Session | null>(null);
    const [profileState, setProfileState] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    // Track when the profile was last updated locally (ms since epoch)
    const lastProfileUpdateRef = useRef<number>(0);

    // Provide a wrapped setter that stamps the last update time
    const setProfile = (p: Profile | null) => {
        lastProfileUpdateRef.current = Date.now();
        setProfileState(p);
    };

    // Debug: log when profileState changes
    useEffect(() => {
        console.debug('SessionProvider: profileState changed ->', profileState);
    }, [profileState]);

    useEffect(() => {
        // This function will get the session and profile
        const fetchSessionAndProfile = async () => {
            const fetchStartedAt = Date.now();
            try {
                setLoading(true);

                // 1. Get the current session
                const { data: { session }, error } = await supabase.auth.getSession();

                if (error) throw error;

                if (session) {
                    setSession(session);

                    // 2. If session exists, fetch the user's profile
                    const { data: profileData, error: profileError } = await supabase
                        .from('profiles')
                        .select(`username, website`) // Only get what we need
                        .eq('id', session.user.id)
                        .single();

                    if (profileError) throw profileError;

                    // If a local update happened after this fetch started, don't overwrite it
                    if (lastProfileUpdateRef.current > fetchStartedAt) {
                        // Skip writing because a newer local profile was set
                        return;
                    }

                    if (profileData) {
                        setProfileState(profileData); // Set the profile state (server-sourced)
                    }
                } else {
                    // If no session, clear session and profile
                    setSession(null);
                    setProfileState(null);
                }
            } catch (e) {
                console.error('Failed to fetch session or profile:', e);
            } finally {
                setLoading(false); // We're done loading
            }
        };

        // Run the fetch function once on load
        fetchSessionAndProfile();

        // 3. Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, newSession) => {
                // This runs when user signs in or out
                setSession(newSession);

                if (newSession) {
                    // User signed in, re-fetch profile
                    fetchSessionAndProfile();
                } else {
                    // User signed out, clear profile
                    setProfileState(null);
                }
            }
        );

        // Cleanup listener on unmount
        return () => subscription.unsubscribe();
    }, []);

    // 4. Broadcast all FOUR values now
    return (
        <SessionContext.Provider value={{ session, profile: profileState, loading, setProfile }}>
            {children}
        </SessionContext.Provider>
    );
}