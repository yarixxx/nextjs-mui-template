import {FeatureCollection} from "geojson";
import {createClient} from "@/src/lib/supabase/server";

export async function getActivityParks(activity_id: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_visited_parks", {
        activity_id,
    });

    if (error) {
        console.error(error);
        throw error;
    }

    return await data;
}

export async function getActivityCities(activity_id: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_visited_cities", {
        activity_id,
    });

    if (error) {
        console.error(error);
        throw error;
    }

    return await data;
}

export async function getActivityFeature(activityId: string): Promise<FeatureCollection> {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_activity_feature', {
        p_activity_id: activityId,
    });

    if (error) {
        console.error(error);
        throw error;
    }

    return data as FeatureCollection;
}