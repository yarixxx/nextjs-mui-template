import {FeatureCollection} from "geojson";
import {createClient} from "@/src/lib/supabase/server";

export async function getAllActivitiesShapes(): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_all_activities_shapes");

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getAllVisitedParksShapes(): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_all_visited_parks");

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

export async function getAllVisitedCitiesShapes(): Promise<FeatureCollection> {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc("get_all_visited_cities_shapes");

    if (error) {
        console.error(error);
        throw error;
    }

    return data;
}

