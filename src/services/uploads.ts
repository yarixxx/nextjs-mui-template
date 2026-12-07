"use server";

import {Feature, FeatureCollection} from "geojson";
import {createClient} from "@/src/lib/supabase/server";

export interface UploadGpxStats {
    allIds: string[],
    totalCities: number,
    totalParks: number,
    totalSegments: number
}

export async function uploadActivityAction(activities: Feature[]): Promise<string[]> {
    console.error('uploadActivityAction, activities:', activities);
    const p_activities = activities.map((act) => {
        return {...act, type: act.properties!['type'], time: act.properties!['time'], name: act.properties!['name']}
    });
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('insert_user_activities_bulk', {p_activities});
    if (error) {
        console.error('uploadActivityAction, error:', error);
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


export async function claimAchievements(allIds: string[]) {
    let totalCities = 0;
    let totalParks = 0;
    let totalSegments = 0;
    for (const id of allIds) {
        const newCities = await claimCities(id);
        totalCities += newCities;
        const newParks = await claimParks(id);
        totalParks += newParks;
        const newSegments = await claimSegments(id);
        totalSegments += newSegments;
    }
    console.info('Total findings:', totalCities, totalParks, totalSegments);
    return {allIds, totalCities, totalParks, totalSegments};
}

export async function uploadGpxActivities(activities: FeatureCollection[]): Promise<UploadGpxStats> {
    console.error('uploadGpxActivities ---', activities);
    const idLists = await Promise.all(
        activities.map(async (activity) => {
            try {
                return await uploadActivityAction(activity.features);
            } catch (err) {
                console.error(`Failed to upload activities`, err);
                throw new Error(
                    `Failed to upload activities: ${err instanceof Error ? err.message : err}`);
            }
        })
    );
    const allIds = idLists.flat();
    if (allIds.length == 0) {
        throw new Error('No activities uploaded');
    }
    return await claimAchievements(allIds);
}

export async function claimCities(activity_id: string) {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('claim_visited_cities', {activity_id});
    if (error) {
        console.error(error);
        throw error;
    } else {
        console.info(`Claimed ${data} cities.`);
    }
    return data;
}

export async function claimSegments(activity_id: string) {
    const supabase = await createClient();
    const {data: {user}, error: userError} = await supabase.auth.getUser();
    if (userError || !user) {
        throw new Error('You must be signed in to discover segments.');
    }

    const {data: activity, error: activityError} = await supabase
        .from('user_activities')
        .select('id')
        .eq('id', activity_id)
        .eq('user_id', user.id)
        .maybeSingle();
    if (activityError) {
        throw activityError;
    }
    if (!activity) {
        throw new Error('Activity not found.');
    }

    const segments = await findVisitedSegments(activity_id);
    console.info(`Found ${segments.length} segments.`);
    return await saveVisitedSegments(segments) || 0;
}

export async function saveVisitedSegments(newSegments: { user_id: string, activity_id: string, osm: string }[]) {
    const supabase = await createClient();
    const {data: insertedRows, error: insertError} = await supabase.from('user_visited_segments')
        .upsert(newSegments, {onConflict: 'user_id,osm,activity_id', ignoreDuplicates: true}).select();
    if (insertError) {
        console.error('Supabase insert error:', insertError);
        throw insertError;
    }
    return insertedRows?.length;
}

export async function findVisitedSegments(activityId: string) {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc(
        'find_user_visited_segments',
        {activity_id: activityId, percent_complete: 0.99}
    );
    if (error) {
        console.error(error);
        throw error;
    }
    return (data ? data : []).map(
        ({user_id, activity_id, osm}: { user_id: string, activity_id: string, osm: string }) => {
            return {user_id, activity_id, osm};
        });
}


export async function claimParks(activity_id: string) {
    const supabase = await createClient();
    const {data, error} = await supabase.rpc('claim_visited_parks', {activity_id});
    if (error) {
        console.error(error);
        throw error;
    } else {
        console.info(`Claimed ${data} parks.`);
    }
    return data;
}
