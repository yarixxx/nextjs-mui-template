import {createClient} from "@/src/lib/supabase/client";
import {SortDirection} from "@mui/material";
import {FeatureCollection, Geometry} from "geojson";
import {buildAiSummaryInput} from "@/src/util/converters";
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

    geometry: Geometry | null;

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


export async function getUserActivitiesShape() {
    const supabase = createClient();
    const {data, error} = await supabase.rpc('get_user_activities_shapes')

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

interface CityStreetsProgress {
    /** Concatenation of city osm id and street name, e.g. "12345:Main Street" */
    id: string;
    /** References my_cities.id */
    city_id: number;
    /** Street name */
    name: string;
    /** Current authenticated user's id (auth.uid()); null if not authenticated */
    user_id: string | null;
    /** Distinct count of segments the user has visited for this street */
    visited_segments: number;
    /** Total distinct segments that make up this street in this city */
    total_segments: number;
    /** Percentage of segments visited (0-100) */
    progress: number;
}

export async function visitedStreetsForCityFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc',
    segmentsFilter: {
        hideCompleted?: boolean,
        cityId: string
    }) {
    return await pagedTableFetcher<CityStreetsProgress>("city_streets_progress", page, pageSize, sortField, sortDirection, segmentsFilter);
}

export interface CitySegmentProgress {
    id: string;
    osm: string;
    name: string;
    area_acres: number;
    user_id: string;
    visited_segments: number;
    total_segments: number;
    progress: number;
}

export async function userCitiesFetcher(
    page: number,
    pageSize: number,
    sortField: string,
    sortDirection: SortDirection = 'asc'
): Promise<PageResult<CitySegmentProgress>> {
    return pagedTableFetcher(
        "cities_segment_progress",
        page,
        pageSize,
        sortField,
        sortDirection
    );
}

interface ParkSegmentProgress {
    /** References my_parks.id */
    id: string;
    /** OpenStreetMap id for the park */
    osm: string;
    /** Park name */
    name: string;
    /** Park area in acres */
    area_acres: number;
    /** Current authenticated user's id (auth.uid()); null if not authenticated */
    user_id: string | null;
    /** Distinct count of segments the user has visited within this park */
    visited_segments: number;
    /** Total segments belonging to this park (my_parks.segments_count) */
    total_segments: number;
    /** Percentage of segments visited (0-100) */
    progress: number;
}

export async function userParksFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc',
    segmentsFilter: { hideNoSegments?: boolean, hideCompleted?: boolean, osm?: string }
) {
    return pagedTableFetcher<ParkSegmentProgress>(
        "park_segment_progress",
        page,
        pageSize,
        sortField,
        sortDirection,
        segmentsFilter,
    );
}

async function pagedTableFetcher<T>(
    table: string,
    page: number,
    pageSize: number,
    sortField: string,
    sortDirection: SortDirection = 'asc',
    segmentsFilter?: { hideNoSegments?: boolean, hideCompleted?: boolean, cityId?: string }
): Promise<PageResult<T>> {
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

    if (segmentsFilter?.cityId) {
        query = query.eq('city_id', segmentsFilter.cityId);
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

export async function userActivitiesFetcher(
    page: number,
    pageSize: number,
    sortField = 'name',
    sortDirection: SortDirection = 'asc') {
    return await pagedTableFetcher<UserActivity>(
        "user_activities", page, pageSize, sortField, sortDirection);
}


export interface UploadGpxStats {
    allIds: string[],
    totalCities: number,
    totalParks: number,
    totalSegments: number
}
