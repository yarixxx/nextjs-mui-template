import {Alert, CircularProgress, Stack, TextField} from "@mui/material";
import Button from "@mui/material/Button";
import {ActionState, login} from "@/src/services/login";
import {useFormStatus} from "react-dom";
import {useActionState} from "react";

function SubmitButton() {
    const {pending} = useFormStatus();
    return (
        <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={pending}
            startIcon={pending && <CircularProgress size={16} color="inherit"/>}
        >
            {pending ? "Logging in..." : "Log in"}
        </Button>
    );
}

const initialState: ActionState = {};

export default function LoginForm({next}: { next?: string }) {
    const [state, formAction] = useActionState(login, initialState);

    return <form action={formAction}>
        <Stack spacing={2}>
            {state?.error && (
                <Alert severity="error">{state.error}</Alert>
            )}
            <input type="hidden" name="next" value={next ?? "/dashboard"}/>
            <TextField label="Email" name="email" type="email" required fullWidth/>
            <TextField label="Password" name="password" type="password" required fullWidth/>
            <SubmitButton/>
        </Stack>
    </form>
}