// contexts/SessionContext.tsx
import { createContext, useContext } from 'react';
import { Session } from '@supabase/supabase-js';

// 1. Define what a "Profile" object looks like
// (This should match the columns in your "profiles" table)
export type Profile = {
    username: string | null;
    website: string | null;
    // You can add more here later, like 'phone_number', 'full_name'
};

// contexts/SessionContext.tsx
// ... (keep all the other code)

// 2. Update the shared type
export type SessionContextType = {
    session: Session | null;
    profile: Profile | null;
    loading: boolean;
    setProfile: (profile: Profile | null) => void; // <-- ADD THIS LINE
};

// 3. Create the Context with the new default value
export const SessionContext = createContext<SessionContextType>({
    session: null,
    profile: null,
    loading: true,
    setProfile: () => {}, // <-- ADD THIS LINE
});

// ... (keep the useSession hook)

// 4. The "useSession" hook (no change here)
export function useSession() {
    const context = useContext(SessionContext);
    if (context === undefined) {
        throw new Error('useSession must be used within a SessionProvider');
    }
    return context;
}