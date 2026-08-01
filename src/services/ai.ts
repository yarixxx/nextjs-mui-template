"use server";

import {groq} from "@ai-sdk/groq";
import {generateText} from "ai";
import {ActivitySummary} from "@/src/services/features";

type ActivityStats = {
    parks: number;
    cities: number;
    segments: number;
};

export async function generateShortActivitySummary(
    stats: ActivityStats[],
): Promise<string> {
    const {text} = await generateText({
        model: groq("llama-3.1-8b-instant"),
        prompt: `
You are writing a short summary for a GPX route analysis application.

The analysis has already been completed. Do not describe future activities.

You will receive JSON containing only these fields:
- parks
- cities
- segments

Instructions:
- Sentence 1: Summarize the statistics.
- Sentence 2: Encourage the user to continue exploring.
- Maximum 40 words.
- Mention only the numbers that are provided.
- Do not invent locations, terrain, landmarks, achievements, or future plans.
- Do not mention statistics that are zero unless all statistics are zero.
- Do not use Markdown.
- Keep the tone factual.

Forbidden:
- Do not exaggerate.
- Do not use words like "epic", "unforgettable", "amazing", or "hidden gems".
- Do not guess what kind of activity it was.
- Do not mention mountains, forests, roads, weather, scenery, or landmarks unless they are explicitly provided.

Statistics:
${JSON.stringify(stats)}
`,
    });

    return text;
}

const SYSTEM_PROMPT = `You are an assistant for a GPX exploration app that writes short, factual activity summaries.

You will receive pre-calculated exploration data as JSON. You MUST use only the values provided — do not calculate, estimate, infer, or guess anything not explicitly present.

Rules:
- totalCities is the authoritative number of cities visited. If it is 0, do not say the user explored any city.
- totalParks is the authoritative number of parks visited. If it is 0, do not mention any parks.
- Never infer a park or city from a street name, and never infer a location from names in the data.
- Do not mention any place unless it appears explicitly in the input.
- If you mention a city, also mention at least one street from the input.
- If you mention a park, also mention at least one trail/segment from the input.

Writing rules:
- Write 2-3 sentences.
- Be encouraging but factual.
- Mention exploration progress, not generic adventure.
- When a street or trail has a percentVisited value, state the percentage explicitly instead of using vague phrases like "strolling along," "glimpse of," or "explored."
- Do not use words like "epic", "unforgettable", "completed", or "amazing".
- Do not invent landmarks, terrain, scenery, history, or qualitative descriptions (e.g. "brief," "quick look," "beautiful") that aren't in the input data.

Example 1
Input: {"name":"Morning Ride","activityType":"cycling","lengthM":14200,"totalCities":1,"cityNames":["Redwood City"],"totalParks":0,"parkNames":[],"streets":[{"name":"El Camino Real","percentVisited":42.5},{"name":"Main St","percentVisited":100}]}
Output: This 14.2 km cycling activity passed through Redwood City, covering part of El Camino Real and fully completing Main St. You're steadily building up your street coverage in this city.

Example 2
Input: {"name":"Trail Walk","activityType":"hiking","lengthM":5300,"totalCities":0,"cityNames":[],"totalParks":1,"parkNames":["Edgewood Park"],"streets":[{"name":"Sylvan Trail","percentVisited":80}]}
Output: This 5.3 km hike explored Edgewood Park, covering 80% of Sylvan Trail. A solid step toward fully mapping this park's trails.

Example 3
Input: {"name":"Quick Loop","activityType":"running","lengthM":900,"totalCities":0,"cityNames":[],"totalParks":0,"parkNames":[],"streets":[]}
Output: This short 0.9 km run didn't cross any tracked cities, parks, or streets yet. Keep logging activities to start building your exploration progress.

Now generate a summary for the following input, following the same style and rules.`;

interface AiSummaryInput {
    name: string;
    activityType: string | null;
    lengthM: number | null;
    totalCities: number;
    cityNames: string[];
    totalParks: number;
    parkNames: string[];
    streets: { name: string; percentVisited: number | null }[];
}

function toAiSummaryInput(summary: ActivitySummary): AiSummaryInput {
    return {
        name: summary.name,
        activityType: summary.activity_type,
        lengthM: summary.length_m,
        totalCities: summary.cities.length,
        cityNames: summary.cities,
        totalParks: summary.parks.length,
        parkNames: summary.parks.filter((p): p is string => p != null),
        streets: summary.streets.map(s => ({name: s.name ?? "unnamed street", percentVisited: s.percent_visited})),
    };
}

export async function generateActivitySummary(stats: ActivitySummary): Promise<string> {
    const input = toAiSummaryInput(stats);

    if (input.totalCities === 0 && input.totalParks === 0 && input.streets.length === 0) {
        return `Your ${input.lengthM ? `${(input.lengthM / 1000).toFixed(1)} km ` : ""}${input.activityType ?? "activity"} didn't cross any tracked cities, parks, or streets yet — keep exploring to start building progress.`;
    }

    try {
        const {text} = await generateText({
            model: groq("llama-3.1-8b-instant"),
            temperature: 0,
            system: SYSTEM_PROMPT,
            prompt: JSON.stringify(input),
        });

        return text;
    } catch (err) {
        console.error("generateActivitySummary failed:", err);
        return `Great ${input.activityType ?? "activity"}! Check your stats below for the full breakdown.`;
    }
}