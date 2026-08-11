import {createClient} from "@/src/lib/supabase/server";
import {generateActivitySummary} from "@/src/services/ai";

export interface ActivitySummary {
    name: string;
    activity_type: string | null;
    length_m: number | null;
    cities: string[];
    parks: (string | null)[];
    streets: PlaceSummary[];
    segments_count: number;
}

export interface PlaceSummary {
    name: string | null;
    osm: string;
    visited_segments: number;
    total_segments: number;
    percent_visited: number;
}

export interface AllActivitiesSummary {
    total_length_m: number;
    activities_count: number;
    cities: PlaceSummary[];
    parks: PlaceSummary[];
    streets: PlaceSummary[];
    segments_count: number;
}


export async function getOrGenerateActivitySummary(activityId: string, summary: ActivitySummary): Promise<string> {
    const supabase = await createClient();

    const {data: activity, error} = await supabase
        .from('user_activities')
        .select('ai_summary')
        .eq('id', activityId)
        .single();

    if (error) {
        console.error('Failed to fetch activity for summary:', error);
    }

    if (activity?.ai_summary) {
        return activity.ai_summary;
    }

    const generatedSummary = await generateActivitySummary(summary);

    const {error: updateError} = await supabase
        .from('user_activities')
        .update({ai_summary: generatedSummary, ai_summary_generated_at: new Date().toISOString()})
        .eq('id', activityId);

    if (updateError) {
        console.error('Failed to cache summary:', updateError);
    }

    return generatedSummary;
}

export async function getActivitySummary(activity_id: string): Promise<ActivitySummary> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_activity_summary", {
        activity_id,
    });

    if (error) {
        console.error(error);
        throw error;
    }

    return await data;
}

export async function getAllActivitySummary(): Promise<AllActivitiesSummary> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_all_activities_summary",);

    if (error) {
        console.error(error);
        throw error;
    }

    return await data;
}

export interface DashboardCounts {
    activities: number;
    distance_m: number;
    segments: number;
    cities: number;
    parks: number;
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
    return getStats("get_dashboard_counts");
}

export async function getCitiesSummary(): Promise<PlaceSummary[]> {
    return getStats<PlaceSummary[]>("get_cities_summary");
}

export async function getParksSummary(): Promise<PlaceSummary[]> {
    return getStats<PlaceSummary[]>("get_parks_summary");
}

export interface StreetSummary extends PlaceSummary {
    city_name: string
    park_name: string
}

export async function getStreetsSummary(): Promise<PlaceSummary[]> {
    const rawSummary = await getStats<StreetSummary[]>("get_streets_summary");
    return rawSummary.map(
        ({name, osm, city_name, park_name, visited_segments, total_segments}) => {
            return {
                name: `${name} (${city_name || park_name || 'Undisclosed location'})`,
                visited_segments,
                total_segments,
                osm
            }
        })
}

export async function getStats<T>(rpc: string): Promise<T> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc(rpc);

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

