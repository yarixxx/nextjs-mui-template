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
import {ExportGpxCell} from "@/src/components/cells/ExportGpxCell";
import {DiscoverSegmentsCell} from "@/src/components/cells/DiscoverSegmentsCell";
import {EditActivityNameCell} from "@/src/components/cells/EditActivityNameCell";
import UploadActivity from "@/src/components/UploadActivity";
import {UploadGpxStats} from "@/src/services/uploads";

export default function UserActivitiesTable() {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortModel, setSortModel] = useState<GridSortModel>([
        {field: 'created_at', sort: 'desc'},
    ]);
    const sortField = sortModel[0]?.field ?? 'created_at';
    const sortDirection = sortModel[0]?.sort ?? 'desc';

    const {data, isLoading, error, mutate} = useSWR(
        ['userActivitiesFetcher', page, pageSize, sortField, sortDirection],
        () => userActivitiesFetcher(page, pageSize, sortField, sortDirection),
        {keepPreviousData: true, revalidateOnFocus: false},
    );

    function onUploaded(stats: UploadGpxStats) {
        mutate();
    }

    const columns: GridColDef<UserActivity>[] = [
        {
            field: 'name',
            headerName: 'Name',
            width: 300,
            renderCell: ({row}) => <EditActivityNameCell
                activityId={row.id}
                name={row.name}
                onSaved={(name) => mutate((current) => current && ({
                    ...current,
                    rows: current.rows.map((activity) =>
                        activity.id === row.id ? {...activity, name} : activity
                    ),
                }))}
            />
        },
        {
            field: 'activity_date',
            headerName: 'Date',
            width: 130,
            renderCell: ({row}) => {
                if (!row.activity_date) {
                    return '—';
                }

                const date = new Date(row.activity_date);
                return Number.isNaN(date.getTime())
                    ? '—'
                    : new Intl.DateTimeFormat(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                    }).format(date);
            },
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
        {
            field: 'cities_count',
            headerName: 'Cities',
            width: 80,
        },
        {
            field: 'parks_count',
            headerName: 'Parks',
            width: 80,
        },
        {
            field: 'segments_count',
            headerName: 'Segments',
            width: 90,
        },
        {
            field: 'discover_segments',
            headerName: 'Discover',
            sortable: false,
            width: 90,
            renderCell: ({row}) => <DiscoverSegmentsCell
                activityId={row.id}
                activityName={row.name}
                onDiscovered={mutate}
            />,
        },
        {
            field: 'summary',
            headerName: 'Show summary',
            sortable: false,
            width: 175,
            renderCell:
                ({row}) => {
                    return <ShowActivitySummaryCell ai_summary={row.ai_summary} id={row.id}/>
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
            field: 'export',
            headerName: 'Export GPX',
            sortable: false,
            width: 100,
            renderCell: ({row}) => <ExportGpxCell activity={row}/>,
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
        <>
            <UploadActivity
                label="Upload activities"
                multiple={true}
                sx={{}}
                callback={onUploaded}/>
            <Paper sx={{height: 700, width: '100%', p: 1}}>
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
        </>
    );
}