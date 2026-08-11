import Paper from '@mui/material/Paper';
import {PlaceSummary} from "@/src/services/allActivitiesStats";
import * as React from "react";
import useSWR from "swr";
import {DataGrid, GridColDef, GridSortModel} from "@mui/x-data-grid";
import {Checkbox, FormControlLabel, Stack} from "@mui/material";
import {useState} from "react";
import {PageResult, visitedStreetsForCityFetcher} from "@/src/services/activities";
import ErrorMessage from "@/src/components/ErrorMessage";

export function isComplete(item: PlaceSummary) {
    return item.total_segments === item.visited_segments;
}

interface VisitedStreetsTableProps {
    cityId: string;
}

export default function VisitedStreetsTable({cityId}: VisitedStreetsTableProps) {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [sortModel, setSortModel] = useState<GridSortModel>([
        {field: 'name', sort: 'desc'},
    ]);
    const [hideCompleted, setHideCompleted] = useState(false);

    const sortField = sortModel[0]?.field ?? 'name';
    const sortDirection = sortModel[0]?.sort ?? 'desc';

    const {data, isLoading, error} = useSWR<PageResult>(
        ['userCitiesFetcher', page, pageSize, sortField, sortDirection, hideCompleted, cityId],
        () => visitedStreetsForCityFetcher(page, pageSize, sortField, sortDirection, {hideCompleted, cityId}),
        {keepPreviousData: true},
    );

    if (error) {
        return <ErrorMessage message="Failed to load streets data."/>;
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
            field: 'total_segments',
            headerName: 'Segments',
            sortable: true,
            width: 120,
            renderCell:
                ({row}) => row.total_segments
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
    ];

    const rows = data?.rows
    const rowCount = data?.total || 0;

    return (
        <Paper sx={{height: 700, width: '100%', p: 1}}>
            <Stack direction="row" spacing={2} sx={{mb: 1, px: 1}}>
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
                    label="Hide completed streets"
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
