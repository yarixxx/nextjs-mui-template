"use client";

import {DataGrid, GridColDef, GridSortModel} from '@mui/x-data-grid';
import useSWR from 'swr';
import React, {useState} from "react";
import {FormControlLabel, Checkbox, Paper, Stack} from "@mui/material";
import ErrorMessage from "@/src/components/ErrorMessage";
import {PageResult, userParksFetcher} from "@/src/services/activities";
import Button from "@mui/material/Button";
import {ParkMapDialog} from "@/src/app/(app)/dashboard/parks/ParkMapDialog";
import {ParkTrailsDialog} from "@/src/app/(app)/dashboard/ParkTrailsDialog";

interface ParkProps {
    id: string
    name: string
    osm: string
    total_segments: number
    progress: number
    area_acres: number
}

function ShowParkCell(row: ParkProps) {
    const [open, setOpen] = useState(false);
    return <>
        <Button onClick={() => setOpen(true)}>Show on Map</Button>
        {open && <ParkMapDialog parkId={row.id} open={open} onClose={() => setOpen(false)}/>}
    </>
}

export default function UserParksTable() {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortModel, setSortModel] = useState<GridSortModel>([
        {field: 'name', sort: 'desc'},
    ]);
    const [hideNoSegments, setHideNoSegments] = useState(false);
    const [hideCompleted, setHideCompleted] = useState(false);

    const sortField = sortModel[0]?.field ?? 'name';
    const sortDirection = sortModel[0]?.sort ?? 'desc';

    const {data, isLoading, error} = useSWR<PageResult>(
        ['userParksFetcher', page, pageSize, sortField, sortDirection, hideNoSegments, hideCompleted],
        () => userParksFetcher(page, pageSize, sortField, sortDirection, {hideNoSegments, hideCompleted}),
        {keepPreviousData: true, revalidateOnFocus: false},
    );

    if (error) {
        return <ErrorMessage message="Failed to load parks data."/>;
    }

    const columns: GridColDef[] = [
        {
            field: 'name',
            headerName: 'Name',
            width: 300,
            renderCell: ({row}) =>
                row.name ?? 'Unknown'
        },
        {
            field: 'area_acres',
            headerName: 'Area',
            width: 100,
            renderCell: ({row}) =>
                <span>{Math.round(row.area_acres)} acres</span>
        },
        {
            field: 'progress',
            headerName: '%',
            sortable: true,
            width: 100,
            renderCell:
                ({row}) => (
                    row.total_segments > 0 && <span>{Math.round(row.progress)}%</span>
                )
        },
        {
            field: 'map',
            headerName: 'Map',
            sortable: false,
            width: 150,
            renderCell:
                ({row}) => <ShowParkCell {...row}/>
        },
        {
            field: 'trailsList',
            headerName: 'Trails',
            sortable: false,
            width: 150,
            renderCell:
                ({row}) => row.total_segments > 0 ? <ParkTrailsDialog
                        osm={row.osm}
                        label={row.total_segments}
                        name={row.name}/> : <Button disabled={true}>0</Button>
        },
    ];

    const rows = (data?.rows ?? []) as ParkProps[];
    const rowCount = data?.total || 0;

    return (
        <Paper sx={{height: 700, width: '100%', p: 1}}>
            <Stack direction="row" spacing={2} sx={{mb: 1, px: 1}}>
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={hideNoSegments}
                            onChange={(e) => {
                                setHideNoSegments(e.target.checked);
                                setPage(0);
                            }}
                        />
                    }
                    label="Hide parks without segments"
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={hideCompleted}
                            onChange={(e) => {
                                setHideCompleted(e.target.checked);
                                setPage(0);
                            }}
                        />
                    }
                    label="Hide completed parks"
                />
            </Stack>
            <DataGrid
                columns={columns}
                rows={rows}
                rowCount={rowCount}
                pageSizeOptions={[10]}
                paginationModel={{page, pageSize}}
                onPaginationModelChange={(model) => {
                    setPage(model.page);
                    setPageSize(model.pageSize);
                }}
                onSortModelChange={(model) => {
                    setSortModel(model);
                    setPage(0);
                }}
                paginationMode="server"
                loading={isLoading}
                pagination
                disableRowSelectionOnClick
            />
        </Paper>
    );
}