"use client";

import {DataGrid, GridColDef, GridSortModel} from '@mui/x-data-grid';
import useSWR from 'swr';
import React, {useState} from "react";
import {Paper,} from "@mui/material";
import ErrorMessage from "@/src/components/ErrorMessage";
import {PageResult, userCitiesFetcher,} from "@/src/services/activities";
import Button from "@mui/material/Button";
import {ParkTrailsDialog} from "@/src/app/(app)/dashboard/ParkTrailsDialog";
import {CityMapDialog} from "@/src/app/(app)/dashboard/cities/CityMapDialog";
import {CityStreetsDialog} from "@/src/app/(app)/dashboard/CityStreetsDialog";

interface CityProps {
    id: string
    name: string
    osm: string
    total_segments: number
    progress: number
    area_acres: number
}

function ShowCityCell(row: CityProps) {
    const [open, setOpen] = useState(false);
    return <>
        <Button onClick={() => setOpen(true)}>Show on Map</Button>
        {open && <CityMapDialog cityId={row.id} open={open} onClose={() => setOpen(false)}/>}
    </>
}

export default function UserCitiesTable() {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortModel, setSortModel] = useState<GridSortModel>([
        {field: 'name', sort: 'desc'},
    ]);

    const sortField = sortModel[0]?.field ?? 'name';
    const sortDirection = sortModel[0]?.sort ?? 'desc';

    const {data, isLoading, error} = useSWR<PageResult>(
        ['userCitiesFetcher', page, pageSize, sortField, sortDirection],
        () => userCitiesFetcher(page, pageSize, sortField, sortDirection),
        {keepPreviousData: true},
    );

    console.log('userCitiesFetcher', data);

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
                ({row}) => <ShowCityCell {...row}/>
        },
        {
            field: 'trailsList',
            headerName: 'Streets',
            sortable: false,
            width: 150,
            renderCell:
                ({row}) => row.total_segments ?
                    <CityStreetsDialog
                        cityId={row.id}
                        label={row.total_segments}
                        name={row.name}/> : <Button disabled={true}>0</Button>
        },
    ];

    const rows = (data?.rows ?? []) as CityProps[];
    const rowCount = data?.total || 0;

    return (
        <Paper sx={{height: 700, width: '100%', p: 1}}>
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