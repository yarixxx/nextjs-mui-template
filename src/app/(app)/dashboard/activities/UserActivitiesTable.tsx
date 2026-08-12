"use client";

import {DataGrid, GridColDef, GridSortModel} from '@mui/x-data-grid';
import useSWR from 'swr';
import React, {useState} from "react";
import {Paper} from "@mui/material";
import ActivityTypeIcon from "@/src/components/ActivityTypeIcon";
import ErrorMessage from "@/src/components/ErrorMessage";
import {userActivitiesFetcher, UserActivity} from "@/src/services/activities";
import DeleteActivityButton from "@/src/components/DeleteActivityButton";
import {ShowMapCell} from "@/src/components/cells/ShowMapCell";
import {ShowActivitySummaryCell} from "@/src/components/cells/ShowActivitySummaryCell";
import UploadActivity from "@/src/components/UploadActivity";
import {UploadGpxStats} from "@/src/services/uploads";
import Button from "@mui/material/Button";

export default function UserActivitiesTable() {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortModel, setSortModel] = useState<GridSortModel>([
        {field: 'created_at', sort: 'desc'},
    ]);
    const sortField = sortModel[0]?.field ?? 'created_at';
    const sortDirection = sortModel[0]?.sort ?? 'desc';

    function onUploaded(stats: UploadGpxStats) {
        console.log('onUploaded', stats)
    }


    const {data, isLoading, error, mutate} = useSWR(
        ['userActivitiesFetcher', page, pageSize, sortField, sortDirection],
        () => userActivitiesFetcher(page, pageSize, sortField, sortDirection),
        {keepPreviousData: true},
    );

    const columns: GridColDef<UserActivity>[] = [
        {
            field: 'name',
            headerName: 'Name',
            width: 200,
            renderCell: ({row}) =>
                row.name
        },
        {
            field: 'activity_type',
            headerName: 'Type',
            width: 80,
            renderCell: ({row}) =>
                <ActivityTypeIcon type={row.activity_type}></ActivityTypeIcon>
        },
        {
            field: 'length_m',
            headerName: 'Distance',
            width: 90,
            renderCell: ({row}) =>
                row.length_m && `${(row.length_m / 1000).toFixed(2)} km`,
        },
        // {
        //     field: 'stats',
        //     headerName: 'Show stats',
        //     sortable: false,
        //     width: 175,
        //     renderCell:
        //         ({}) => {
        //             return <Button>Show stats</Button>
        //         }
        // },
        {
            field: 'summary',
            headerName: 'Show summary',
            sortable: false,
            width: 175,
            renderCell:
                ({row}) => {
                    return <ShowActivitySummaryCell ai_summary={row.ai_summary} id={row.id} />
                }
        },
        {
            field: 'map',
            headerName: 'Map',
            sortable: false,
            width: 150,
            renderCell:
                ({row}) => {
                    return <ShowMapCell activityId={row.id}/>
                }
        },
        {
            field: 'delete',
            headerName: 'Delete',
            width: 120,
            renderCell: ({row}) => {
                return <DeleteActivityButton
                    activityId={row.id}
                    activityName={row.name}
                    onDeleted={mutate}
                />
            }
        },
    ];

    if (error) {
        return <ErrorMessage message="Failed to load activities data."/>;
    }

    const rows = data?.rows ?? []
    const rowCount = data?.total || 0;

    return (
        <Paper sx={{height: 700, width: '100%'}}>
            <UploadActivity
                label="Upload activities"
                multiple={true}
                sx={{}}
                callback={onUploaded}/>
            <DataGrid<UserActivity>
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