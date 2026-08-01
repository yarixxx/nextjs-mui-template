"use client";

import {createContext, useContext, useEffect, useState} from "react";
import {createClient} from "@/src/lib/supabase/client";
import type {User} from "@supabase/supabase-js";

interface AuthContextValue {
    user: User | null;
    isAnonymous: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    isAnonymous: true,
    signOut: async () => {
    },
});

export function useAuth() {
    return useContext(AuthContext);
}

export default function AuthProvider({children}: { children: React.ReactNode; }) {
    const [ready, setReady] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    async function resetAuth() {
        const supabase = await createClient();

        await supabase.auth.signOut();

        await supabase.auth.signInAnonymously();
    }

    useEffect(() => {
        const supabase = createClient();

        async function init() {
            const {data: {session}} = await supabase.auth.getSession();

            if (!session) {
                const { data, error } = await supabase.auth.signInAnonymously();
                if (error) console.error(error);
                setUser(data?.user ?? null);
            } else {
                setUser(session.user);
            }

            setReady(true);
        }

        init();

        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => listener.subscription.unsubscribe();
        // resetAuth();
    }, []);

    async function signOut() {
        const supabase = await createClient();
        await supabase.auth.signOut();
        // AuthProvider's own onAuthStateChange listener will fire, setting user to null;
        // middleware will then redirect on the next request since there's no real session.
    }

    if (!ready) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ user, isAnonymous: user?.is_anonymous ?? true, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}