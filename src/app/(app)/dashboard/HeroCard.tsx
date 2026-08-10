import {Card, CardContent, Typography, CircularProgress} from "@mui/material";
import {BriefStats} from "@/src/app/(app)/dashboard/BriefStats";
import {Suspense} from "react";

export function HeroCard() {
    return (
        <Card>
            <CardContent>
                <Typography variant="h5" sx={{mb: 1.5}}>
                    All Achievements
                </Typography>

                <Suspense fallback={<CircularProgress/>}>
                    <BriefStats/>
                </Suspense>
            </CardContent>
        </Card>
    );
}