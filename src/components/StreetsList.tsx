import React from 'react';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Box,
    Chip,
    Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ParkIcon from '@mui/icons-material/Park';
import AltRouteIcon from '@mui/icons-material/AltRoute';

export interface Item {
    osm: string;
}

export interface StreetGroup {
    name: string;
    segments: Item[];
}

export interface LocationGroup {
    group: string;
    streets: StreetGroup[];
}

interface GroupedListProps {
    data: LocationGroup[];
}

function NameGroupRow({name, count}: { name: string; count: number }) {
    return (
        <Box
            sx={{
                px: 3,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
            }}
        >
            <AltRouteIcon fontSize="small" color="action"/>
            <Typography variant="subtitle1" sx={{color: 'text.secondary'}}>
                {name}
            </Typography>
            <Chip label={count} size="small" sx={{height: 20}}/>
        </Box>
    );
}

function LocationAccordion({group, streets}: LocationGroup) {
    const totalSegmentsCount = streets.reduce(
        (acc, {segments}) => acc + segments.length, 0);

    return (
        <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon/>}>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5}}>
                    <ParkIcon color="primary"/>
                    <Typography variant="h6" sx={{flexGrow: 1}}>
                        {group}
                    </Typography>
                    <Chip
                        label={`${totalSegmentsCount} segments`}
                        size="small"
                        color="primary"
                        variant="outlined"
                    />
                </Box>
            </AccordionSummary>

            <AccordionDetails sx={{p: 0}}>
                {streets.map((nameGroup, i) => (
                    <React.Fragment key={nameGroup.name}>
                        {i > 0 && <Divider/>}
                        <NameGroupRow name={nameGroup.name} count={nameGroup.segments.length}/>
                    </React.Fragment>
                ))}
            </AccordionDetails>
        </Accordion>
    );
}

export default function StreetsList({data}: GroupedListProps) {
    return (
        <Box>
            {data.map((locationGroup, i) => (
                <LocationAccordion
                    key={locationGroup.group}
                    {...locationGroup}/>
            ))}
        </Box>
    );
}