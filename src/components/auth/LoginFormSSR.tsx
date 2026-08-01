import {TextField} from "@mui/material";
import Button from "@mui/material/Button";
import {login} from "@/src/services/login";

export default function LoginFormSSR({next}: { next?: string }) {
    return <form action={login}>
        <input type="hidden" name="next" value={next ?? "/dashboard"}/>
        <TextField label="Email" name="email" type="email" required fullWidth/>
        <TextField label="Password" name="password" type="password" required fullWidth/>
        <Button
            type="submit"
            variant="contained"
            fullWidth
        >
            Log in
        </Button>
    </form>
}