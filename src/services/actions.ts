import {createClient} from "@/src/lib/supabase/server";
import {StatsResults} from "@/src/services/activities";

export async function statsResultsFetcher(): Promise<StatsResults> {
    const supabase = await createClient();
    const {data: {user}, error} = await supabase.auth.getUser();

    if (error) {
        console.error(error);
        throw error;
    }
    if (!user) {
        throw Error('Execute order 66.');
    }

    const {data: dashboardCounts, error: countError} = await supabase.rpc('get_dashboard_counts', {uid: user.id});
    if (countError) {
        console.error('countError', countError?.message)
    }

    const [
        trailsResult,
        parksResult,
    ] = await Promise.all([
        supabase
            .from('user_completed_street_counts')
            .select('')
            .eq('user_id', user.id)
            .single(),

        supabase
            .from('visited_park_segments_summary')
            .select('')
            .eq('user_id', user.id)
            .single(),
    ]);

    const completed_street_count = trailsResult.success && trailsResult.data ? trailsResult.data.completed_street_count : 0;
    const completed_parks = parksResult.success && parksResult.data ? parksResult.data.completed_parks : 0;
    const in_progress_parks = parksResult.success && parksResult.data ? parksResult.data.in_progress_parks : 0;

    return {
        activities: dashboardCounts[0].activities,
        visitedCities: dashboardCounts[0].visited_cities,
        visitedParks: dashboardCounts[0].visited_parks,
        segments: dashboardCounts[0].visited_segments,
        completedParks: completed_parks,
        inProgressParks: in_progress_parks,
        trails: completed_street_count,
    };
}
