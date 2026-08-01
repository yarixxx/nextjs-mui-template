import {CircularProgress, TextField} from "@mui/material";
import Button from "@mui/material/Button";
import {login} from "@/src/services/login";
import {useFormStatus} from "react-dom";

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

export default function LoginForm({next}: { next?: string }) {
    return <form action={login}>
        <input type="hidden" name="next" value={next ?? "/dashboard"}/>
        <TextField label="Email" name="email" type="email" required fullWidth/>
        <TextField label="Password" name="password" type="password" required fullWidth/>
        <SubmitButton/>
    </form>
}