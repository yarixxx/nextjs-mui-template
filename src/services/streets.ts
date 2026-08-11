import {createClient} from "@/src/lib/supabase/client";
import {PlaceSummary} from "@/src/services/allActivitiesStats";

export async function getTrailsForPark(osm: string): Promise<PlaceSummary[]> {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_trails_for_park", {park_osm: osm});
    console.log('getTrailsForPark', data)
    return data;
}

export async function getStreetsForCity(osm: string): Promise<PlaceSummary[]> {
    const supabase = createClient();
    const {data} = await supabase.rpc("get_streets_for_city", {city_osm: osm});
    console.log('getStreetsForCity', data);
    return data;
}

