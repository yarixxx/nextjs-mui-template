"use client";

import React, {useState} from "react";
import {
    Button,
    Card,
    CardContent,
    TextField,
    Stack,
    Alert, Link,
} from "@mui/material";
import {createClient} from "@/src/lib/supabase/client";
import NextLink from "next/link";

export default function SignupForm() {
    const supabase = createClient();

    const [email, setEmail] = useState("");
    const [nickname, setNickname] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function signUpEmail() {
        setMessage("");

        const {data, error} = await supabase.auth.updateUser({
            email,
            password,
            data: {nickname},
        });

        if (error) {
            setMessage(error.message);
            return;
        }

        setMessage("Account created successfully");
    }

    return (
        <Card
            variant="outlined"
            sx={{
                minWidth: 250,
                maxWidth: 300,
            }}
        >
            <CardContent>
                <Stack spacing={2}>
                    <TextField
                        label="Nickname"
                        type="nickname"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                    />


                    <TextField
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <TextField
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Button
                        variant="contained"
                        onClick={signUpEmail}
                    >
                        Create account
                    </Button>

                    {message && (
                        <Alert>
                            {message} <NextLink href="/dashboard/">Go to Dashboard</NextLink>
                        </Alert>
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
}