import {Button, Card, CardContent, Typography} from "@mui/material";
import * as React from "react";
import SignupForm from "@/src/components/auth/SignupForm";

export default function CreateAccount() {
    return (<Card
        sx={{
            position: "absolute",
            right: 16,
            bottom: 16,
            minWidth: 250,
            zIndex: 1000,
            boxShadow: 3,
        }}
    >
        <CardContent>
            <SignupForm />
        </CardContent>
    </Card>)
}