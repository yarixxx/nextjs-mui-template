import {Card, CardContent, Typography, Stack, CircularProgress} from "@mui/material";
import {BriefStats} from "@/src/app/(app)/dashboard/BriefStats";
import {StreetsList} from "@/src/app/(app)/dashboard/StreetsList";
import {CitiesList} from "@/src/app/(app)/dashboard/CitiesList";
import {ParksList} from "@/src/app/(app)/dashboard/ParksList";
import {Suspense} from "react";

export function HeroCard() {
    return (
        <Card>
            <CardContent>
                <Typography variant="h5" sx={{mb: 1.5}}>
                    All Achievements
                </Typography>

                <section>
                    <Suspense fallback={<CircularProgress />}>
                        <BriefStats/>
                    </Suspense>
                </section>

                <section>
                    <Typography variant="h5" sx={{mb: 1.5}}>
                        Progress
                    </Typography>
                    <Stack
                        direction={{xs: 'column', md: 'row'}}
                        spacing={2}
                        sx={{mt: 1, alignItems: 'stretch'}}
                    >
                        <Suspense fallback={<CircularProgress />}>
                            <StreetsList/>
                        </Suspense>
                        <Suspense fallback={<CircularProgress />}>
                            <CitiesList/>
                        </Suspense>
                        <Suspense fallback={<CircularProgress />}>
                            <ParksList/>
                        </Suspense>
                    </Stack>
                </section>
            </CardContent>
        </Card>
    );
}