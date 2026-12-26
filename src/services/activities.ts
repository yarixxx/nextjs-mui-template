import {createClient} from "@/src/lib/supabase/client";
import {SortDirection} from "@mui/material";
import {FeatureCollection, Geometry} from "geojson";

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

    segments_count: number;

    cities_count: number;

    parks_count: number;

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

export async function getUserActivitiesShape(): Promise<FeatureCollection> {
    console.log('getUserActivitiesShape');
    const supabase = createClient();
    const {data: {user}, error: authError} = await supabase.auth.getUser();

    if (authError) {
        console.error(authError);
        throw authError;
    }
    if (!user) {
        throw new Error('Not authenticated');
    }

    const {data: activities, error: activitiesError} = await supabase
        .from('user_activities')
        .select('id')
        .eq('user_id', user.id);

    if (activitiesError) {
        console.error(activitiesError);
        throw activitiesError;
    }

    const activityIds = (activities ?? []).map((activity) => activity.id);

    const activityFeatures = await Promise.all(
        activityIds.map((activityId) => getActivityFeature(activityId))
    );

    return {
        type: 'FeatureCollection',
        features: activityFeatures.flatMap((collection) => collection.features ?? []),
    };
}

export async function getActivityDetails(activity_id: string) {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_activity_details", {
        my_activity_id: activity_id,
    });
    return data;
}

interface StreetSegment {
    name: string | null;
    osm: string;
    city: string | null;
    city_id: string | null; // UUID
    park: string | null;
    park_id: string | null; // UUID
}

export interface ExtraActivityDetails {
    activityId: string; // UUID
    activityType: string | null;
    distance: number | null;
    streets: StreetSegment[];
}

export async function getActivityDetailsForAi(activity_id: string) {
    return await `Not enough information for AI summary (${activity_id}`;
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

export async function getActivityFeature(activityId: string): Promise<FeatureCollection> {
    const supabase = createClient();
    const {data, error} = await supabase.rpc('get_activity_feature', {
        p_activity_id: activityId,
    });

    if (error) {
        console.error(error);
        throw error;
    }

    return data as FeatureCollection;
}

export async function getActivitySegments(activityId: string): Promise<FeatureCollection> {
    const supabase = createClient();
    const {data, error} = await supabase.rpc('get_activity_segments', {
        my_activity_id: activityId,
    });

    console.log('getActivitySegments', data)

    if (error) {
        console.error(error);
        throw error;
    }

    return data as FeatureCollection;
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
    console.log('getCitySegmentsShape', p_city_id);
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_city_segments_shape", {p_city_id});

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getCityParksShape(p_city_id: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_city_parks_geojson", {city_osm: p_city_id});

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

export async function updateActivityName(id: string, name: string): Promise<void> {
    const normalizedName = name.trim();
    if (!normalizedName) {
        throw new Error('Activity name cannot be empty');
    }

    const supabase = createClient();
    const {data: {user}, error: authError} = await supabase.auth.getUser();

    if (authError) {
        console.error(authError);
        throw authError;
    }
    if (!user) {
        throw new Error('Not authenticated');
    }

    const {data, error} = await supabase
        .from('user_activities')
        .update({name: normalizedName})
        .eq('id', id)
        .eq('user_id', user.id)
        .select('id')
        .maybeSingle();

    if (error) {
        console.error(error);
        throw error;
    }
    if (!data) {
        throw new Error('Activity not found or not permitted to update');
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
    return await pagedTableFetcher<CityStreetsProgress>("user_visited_streets", page, pageSize, sortField, sortDirection, segmentsFilter);
}

export interface CitySegmentProgress {
    id: string;
    osm: string;
    name: string;
    city_id: string;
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
    console.log('userCitiesFetcher', page, pageSize, sortField, sortDirection);
    return pagedTableFetcher(
        "user_visited_cities_list",
        page,
        pageSize,
        sortField,
        sortDirection
    );
}

interface ParkSegmentProgress {
    id: string;
    /** OpenStreetMap id for the park (parks.osm) */
    osm: string;
    /** Park name (parks.name) */
    name: string;
    /** Park area in acres */
    area_acres: number;
    /** User id (user_visited_parks.user_id) */
    user_id: string | null;
    /** Distinct count of segments the user has visited within this park */
    visited_segments: number;
    /** Total segments belonging to this park (parks.total_segments) */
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
        "user_visited_parks_list",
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

        console.log('data', data);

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
