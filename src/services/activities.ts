import {createClient} from "@/src/lib/supabase/client";
import {SortDirection} from "@mui/material";
import {Feature, FeatureCollection, GeoJsonProperties, Geometry} from "geojson";
import {buildAiSummaryInput, fileToGpx} from "@/src/util/converters";
import {generateActivitySummary} from "@/src/services/ai";

export interface NamedFeatureCollection extends FeatureCollection {
    name: string;
}

export interface UserActivity {
    /** Primary key, defaults to gen_random_uuid() */
    id: string;

    /** Nullable foreign key to a user */
    user_id: string | null;

    /** Defaults to now() at insert time */
    created_at: string | null; // ISO timestamp string

    /** Simplified version of `geometry`, set by trigger */
    simplified_geometry: Geometry | null;

    /** When the activity occurred */
    activity_date: string | null; // ISO timestamp string

    /** e.g. "run", "ride", "hike", etc. */
    activity_type: string | null;

    /** Required name field */
    name: string;

    /** Length in meters */
    length_m: number | null;

    /** AI-generated summary text */
    ai_summary: string | null;

    /** When the AI summary was generated */
    ai_summary_generated_at: string | null; // ISO timestamp string
}

export type PageResult<T = unknown> = {
    rows: T[];
    total: number;
};
export type CompletionFilter = 'all' | 'completed' | 'not_completed';
export type StatsResults = {
    activities: number;
    visitedParks: number;
    completedParks: number;
    inProgressParks: number;
    trails: number;
    visitedCities: number;
    segments: number;
};


export async function getUserActivitiesShape() {
    const supabase = createClient();
    const { data, error } = await supabase.rpc('get_user_activities_shapes')

    if (error) {
        console.error(error);
    }

    return data;
}

export async function getActivityDetails(activity_id: string) {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_activity_details", {
        my_activity_id: activity_id,
    });
    return data;
}

export async function getActivityDetailsForAi(activity_id: string) {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_extra_activity_details", {
        my_activity_id: activity_id,
    });
    const stats = data ? buildAiSummaryInput(data) : null;
    if (!stats) {
        return 'Not enough information for AI summary';
    }
    return await generateActivitySummary(stats)
}

export async function getActivity(activity_id: string): Promise<UserActivity[] | null> {
    const supabase = createClient();
    const {data: {user}} = await supabase.auth.getUser();
    const {data: activity, error} = await supabase.from('user_activities').select().eq('id', activity_id)
        .eq('user_id', user!.id);
    if (error) {
        console.error(error);
    }
    return activity;
}

export async function getActivityCities(activity_id: string) {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_activity_cities", {
        my_activity_id: activity_id,
    });
    return await data;
}

export async function getActivityParks(activity_id: string) {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_activity_parks", {
        my_activity_id: activity_id,
    });
    return data;
}


export async function getCityShape(p_city_id: string): Promise<NamedFeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_city_shape", {p_city_id});

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getCitySegmentsShape(p_city_id: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_city_segments_shape", {p_city_id});

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getParkShape(p_park_id: string): Promise<NamedFeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_park_shape", {p_park_id});

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getParkSegmentsShape(p_park_id: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_park_segments_shape", {p_park_id});

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}


export async function uploadActivityAction(activities: Feature<Geometry, GeoJsonProperties>[]): Promise<string[]> {
    const p_activities = activities.map((act) => {
        return {...act, type: act.properties!['type'], time: act.properties!['time'], name: act.properties!['name']}
    });
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('insert_user_activities_bulk', {p_activities});
    if (error) {
        console.error(error);
        throw error;
    } else {
        if (data) {
            console.info(`Saved ${data.length} activities.`);
        } else {
            console.info('Not saved activities.');
        }
    }
    return data.map((activity: { id: string; }) => activity.id);
}

export async function saveVisitedSegments(newSegments: { user_id: string, activity_id: string, osm: string }[]) {
    const supabase = createClient();
    const {data: insertedRows, error: insertError} = await supabase.from('my_visited_segments')
        .upsert(newSegments, {onConflict: 'user_id,osm', ignoreDuplicates: true}).select();
    if (insertError) {
        console.error('Supabase insert error:', insertError);
    }

    return insertedRows?.length;
}

export async function claimCities(my_activity_id: string) {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('claim_cities', {my_activity_id});
    if (error) {
        console.error(error);
        throw error;
    } else {
        console.info(`Claimed ${data} cities.`);
    }
    return data;
}

export async function claimSegments(activity_id: string) {
    const segments = await findVisitedSegments(activity_id);
    console.info(`Found ${segments.length} segments.`);
    return await saveVisitedSegments(segments) || 0;
}

export async function claimParks(my_activity_id: string) {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('claim_parks', {my_activity_id});
    if (error) {
        console.error(error);
        throw error;
    } else {
        console.info(`Claimed ${data} parks.`);
    }
    return data;
}

export async function deleteActivity(id: string) {
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Not authenticated');
    }

    const {data, error} = await supabase
        .from('user_activities')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .select();

    console.info(`Deleted activity ${id}`, error, data);

    if (error) {
        console.error(error);
        throw error;
    }
}

export async function visitedCitiesFetcher(
    page: number, pageSize: number,
    sortField = 'name', sortDirection: SortDirection = 'asc', completionFilter: CompletionFilter = 'all'
) {
    return pagedTableFetcher("my_visited_cities_short", page, pageSize, sortField, sortDirection, completionFilter);
}

export async function visitedParksFetcher(
    page: number, pageSize: number,
    sortField = 'name', sortDirection: SortDirection = 'asc', completionFilter: CompletionFilter = 'all'
) {
    return pagedTableFetcher("my_visited_parks_full", page, pageSize, sortField, sortDirection, completionFilter);
}

export async function userCitiesFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc'
) {
    return pagedTableFetcher(
        "cities_segment_progress",
        page,
        pageSize,
        sortField,
        sortDirection
    );
}

export async function userParksFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc',
    segmentsFilter: {hideNoSegments: boolean, hideCompleted: boolean}
) {
    return pagedTableFetcher(
        "park_segment_progress",
        page,
        pageSize,
        sortField,
        sortDirection,
        segmentsFilter,
    );
}


export async function visitedStreetsWithSegmentsFetcher(
    page: number, pageSize: number,
    sortField = 'name', sortDirection: SortDirection = 'asc', completionFilter: CompletionFilter = 'all'
) {
    const actualSortField = sortField === 'progress' ? 'segment_count' : sortField;
    return pagedTableFetcher("my_visited_streets_short", page, pageSize, actualSortField, sortDirection, completionFilter);
}

export async function findVisitedSegments(activityId: string) {
    const supabase = createClient();
    const {data, error} = await supabase.rpc(
        'find_visited_segments',
        {activity_id: activityId, percent_complete: 0.99}
    );
    if (error) {
        console.error(error);
    }
    return (data ? data : []).map(
        ({user_id, activity_id, osm}: { user_id: string, activity_id: string, osm: string }) => {
            return {user_id, activity_id, osm};
        });
}

async function pagedTableFetcher(
    table: string,
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc',
    segmentsFilter?: {hideNoSegments: boolean, hideCompleted: boolean}
): Promise<PageResult> {
    const supabase = createClient();
    const {data: {user}} = await supabase.auth.getUser();
    if (!user) {
        throw new Error('Not authenticated');
    }
    const from = page * pageSize;
    const to = from + pageSize - 1;
    let query = supabase.from(table).select('*', {count: 'exact'});

    if (segmentsFilter?.hideNoSegments) {
        query = query.gt('total_segments', 0);
    }

    if (segmentsFilter?.hideCompleted) {
        query = query.neq('progress', 100);
    }

    const {data, count, error} = await query
        .order(sortField, {ascending: sortDirection === 'asc'})
        .eq('user_id', user!.id)
        .range(from, to);

    if (error) {
        console.error('pagedTableFetcher', table, error.message);
        throw new Error(`Failed to fetch ${table}: ${error.message}`);
    }
    return {rows: data ?? [], total: count ?? 0};
}

export async function activitiesFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc'): Promise<PageResult> {
    return pagedTableFetcher("my_activities_full", page, pageSize, sortField, sortDirection);
}

export async function activitiesFetcherShort(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc'): Promise<PageResult> {
    return pagedTableFetcher("my_activities_short", page, pageSize, sortField, sortDirection);
}


export async function userActivitiesFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc'): Promise<PageResult> {
    const data = await pagedTableFetcher("user_activities", page, pageSize, sortField, sortDirection);
    console.log('userActivitiesFetcher', data)
    return data;
}


export interface UploadGpxStats {
    allIds: string[],
    totalCities: number,
    totalParks: number,
    totalSegments: number
}
