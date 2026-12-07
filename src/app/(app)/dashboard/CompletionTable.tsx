import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import {PlaceSummary} from "@/src/services/allActivitiesStats";
import {ParkTrailsDialog} from "@/src/app/(app)/dashboard/ParkTrailsDialog";
import * as React from "react";
import {CityStreetsDialog} from "@/src/app/(app)/dashboard/CityStreetsDialog";

function isComplete(item: PlaceSummary) {
    return item.total_segments === item.visited_segments;
}

interface CompletionTableProps {
    type: string
    label: string;
    items: (PlaceSummary)[]
}

export default function CompletionTable(
    {
        type,
        label,
        items,
    }: CompletionTableProps) {
    const completedCount = items.filter(isComplete).length;
    const sortedItems = items.sort((a: PlaceSummary, b: PlaceSummary) => {
        return a.total_segments / a.visited_segments - b.total_segments / b.visited_segments
    });
    return (
        <TableContainer component={Paper}>
            <Table sx={{minWidth: 650}} size="small" aria-label="a dense table">
                <TableHead>
                    <TableRow>
                        <TableCell>
                            {label}
                        </TableCell>
                        <TableCell align="right">
                            {completedCount} / {items.length}
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sortedItems.map((item, i) => {
                            const hasValidSegments = item.total_segments != null && item.total_segments > 0;
                            const percent = hasValidSegments ? (item.visited_segments / item.total_segments) * 100 : 0;
                            return <TableRow
                                key={`${item.name ?? "unnamed"}-${i}`}
                                sx={{'&:last-child td, &:last-child th': {border: 0}}}
                            >
                                <TableCell component="th" scope="row">
                                    {type === 'park' ?
                                        <ParkTrailsDialog name={item.name ?? 'Unknown'} label={item.name ?? "Unnamed"}
                                                          osm={item.osm}/> :
                                        (item.city_id && <CityStreetsDialog label={item.name ?? "Unnamed"} name={item.name ?? "No specified"}
                                                           cityId={item.city_id}/>)}
                                </TableCell>
                                <TableCell align="right">
                                    {hasValidSegments ? `${Math.round(percent)}%` : "—"}
                                </TableCell>
                            </TableRow>
                        }
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    )
}
