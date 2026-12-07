"use client";

import {DataGrid, GridColDef, GridSortModel} from '@mui/x-data-grid';
import useSWR from 'swr';
import React, {useState} from "react";
import {Paper, SortDirection,} from "@mui/material";
import ErrorMessage from "@/src/components/ErrorMessage";
import {CitySegmentProgress, userCitiesFetcher,} from "@/src/services/activities";
import Button from "@mui/material/Button";
import {CityMapDialog} from "@/src/app/(app)/dashboard/cities/CityMapDialog";
import {CityStreetsDialog} from "@/src/app/(app)/dashboard/CityStreetsDialog";
import UploadActivity from "@/src/components/UploadActivity";

interface CityProps {
    id: string
    name: string
    osm: string
    cityId: string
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
        {field: 'progress', sort: 'desc'},
    ]);

    const sortField = sortModel[0]?.field ?? 'progress';
    const sortDirection: SortDirection = sortModel[0]?.sort ?? 'desc';

    const {data, isLoading, error, mutate} = useSWR(
        ['userCitiesFetcher', page, pageSize, sortField, sortDirection],
        () => userCitiesFetcher(page, pageSize, sortField, sortDirection),
        {keepPreviousData: true, revalidateOnFocus: false},
    );

    if (error) {
        console.error('Error fetching cities data:', error);
        return <ErrorMessage message="Failed to load cities data."/>;
    }

    const columns: GridColDef<CitySegmentProgress>[] = [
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
                ({row}) => <ShowCityCell cityId={row.city_id} {...row}/>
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
                        label={`${row.total_segments}`}
                        name={row.name}/> : <Button disabled={true}>0</Button>
        },
    ];

    const rows = data?.rows ?? []
    const rowCount = data?.total || 0;

    return (
        <>
            <UploadActivity
                label="Upload Activities"
                multiple={true}
                sx={{}}
                callback={() => mutate()}
            />
            <Paper sx={{height: 700, width: '100%', p: 1}}>
                <DataGrid<CitySegmentProgress>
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
        </>
    );
}