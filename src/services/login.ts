"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/src/lib/supabase/server";
import {User} from "@supabase/supabase-js";

export async function getCurrentUser(): Promise<User | null> {
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();
    return user;
}

export async function login(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const next = (formData.get("next") as string) || "/dashboard";

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
        // Server Actions can't easily return validation state without extra wiring —
        // see note below for the two common approaches
        redirect(`/?error=${encodeURIComponent(error.message)}`);
    }

    redirect(next);
}