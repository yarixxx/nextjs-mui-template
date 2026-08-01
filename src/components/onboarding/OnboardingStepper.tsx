"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import {createOnboardingSteps} from "./onboardingSteps";
import {useActivityAnalysis} from "@/src/hooks/useActivityAnalysis";
import {useEffect} from "react";

export default function OnboardingStepper() {
    const {
        stagedActivities,
        summary,
        processFiles
    } = useActivityAnalysis();
    const [activeStep, setActiveStep] = React.useState(0);

    const steps = createOnboardingSteps(
        processFiles,
        summary,
        stagedActivities
    );

    useEffect(() => {
        console.log('stagedActivities', stagedActivities);
        if (stagedActivities.length > 0) {
            setActiveStep(2);
        }
    }, [stagedActivities]);

    return (
        <Box>
            <Stepper activeStep={activeStep} orientation="horizontal">
                {steps.map((step, index) => (
                    <Step key={step.label}>
                        <StepLabel
                            onClick={() => {
                                if (activeStep > index) {
                                    setActiveStep(index);
                                }
                            }}
                            sx={{ cursor: activeStep > index ? 'pointer' : 'default' }}
                            optional={
                                <Typography variant="caption">
                                    {step.description}
                                </Typography>
                            }
                        >
                            {step.label}
                        </StepLabel>
                    </Step>
                ))}
            </Stepper>
            <Box sx={{ mt: 3 }}>
                {steps[activeStep].render()}

                <Box sx={{ mt: 2 }}>
                    {activeStep > 0 && (
                        <Button onClick={() => setActiveStep((s) => s - 1)}>
                            Back
                        </Button>
                    )}

                    {activeStep < steps.length - 1 && (
                        <Button
                            sx={{ ml: 1 }}
                            variant="contained"
                            onClick={() => setActiveStep((s) => s + 1)}
                        >
                            Next
                        </Button>
                    )}
                </Box>
            </Box>
        </Box>
    );
}