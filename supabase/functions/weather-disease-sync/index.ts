import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.100.1/cors";

// East Africa monitoring locations
const LOCATIONS = [
  { name: "Nairobi", country: "Kenya", lat: -1.286, lon: 36.817 },
  { name: "Mombasa", country: "Kenya", lat: -4.043, lon: 39.668 },
  { name: "Kisumu", country: "Kenya", lat: -0.091, lon: 34.768 },
  { name: "Nakuru", country: "Kenya", lat: -0.303, lon: 36.080 },
  { name: "Eldoret", country: "Kenya", lat: 0.514, lon: 35.269 },
  { name: "Garissa", country: "Kenya", lat: -0.453, lon: 39.646 },
  { name: "Turkana", country: "Kenya", lat: 3.119, lon: 35.597 },
  { name: "Kampala", country: "Uganda", lat: 0.347, lon: 32.582 },
  { name: "Dar es Salaam", country: "Tanzania", lat: -6.792, lon: 39.208 },
  { name: "Kigali", country: "Rwanda", lat: -1.950, lon: 30.059 },
];

interface WeatherResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
    relative_humidity_2m_mean?: number[];
    wind_speed_10m_max: number[];
  };
}

function computeDiseaseRisk(temp: number, rainfall: number, humidity: number): { score: number; diseases: string[] } {
  const diseases: string[] = [];
  let score = 0;

  // Malaria risk: high rainfall + warm temps (20-35°C) + high humidity
  if (rainfall > 5 && temp >= 20 && temp <= 35 && humidity > 60) {
    score += 35;
    diseases.push("Malaria");
  }

  // Cholera risk: heavy rainfall + flooding potential + warm temps
  if (rainfall > 20 && temp > 20) {
    score += 30;
    diseases.push("Cholera");
  }

  // Dengue risk: warm temps + standing water from rain
  if (temp >= 25 && temp <= 35 && rainfall > 3 && humidity > 50) {
    score += 25;
    diseases.push("Dengue");
  }

  // Rift Valley Fever: heavy, sustained rainfall in arid areas
  if (rainfall > 30) {
    score += 20;
    diseases.push("Rift Valley Fever");
  }

  // Respiratory infections: cold temps + low humidity
  if (temp < 15 || humidity < 30) {
    score += 15;
    diseases.push("Respiratory Infections");
  }

  // Meningitis: hot, dry, dusty conditions
  if (temp > 30 && humidity < 40 && rainfall < 1) {
    score += 20;
    diseases.push("Meningitis");
  }

  return { score: Math.min(score, 100), diseases };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.json().catch(() => ({}));
    const daysBack = body.days_back ?? 7;
    const results: { location: string; records: number; error?: string }[] = [];

    for (const loc of LOCATIONS) {
      try {
        const endDate = new Date().toISOString().split("T")[0];
        const startDate = new Date(Date.now() - daysBack * 86400000).toISOString().split("T")[0];

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max&start_date=${startDate}&end_date=${endDate}&timezone=Africa/Nairobi`;

        const resp = await fetch(url);
        if (!resp.ok) {
          results.push({ location: loc.name, records: 0, error: `API ${resp.status}` });
          continue;
        }

        const data: WeatherResponse = await resp.json();
        const days = data.daily.time.length;

        for (let i = 0; i < days; i++) {
          const tempAvg = data.daily.temperature_2m_mean[i];
          const rainfall = data.daily.precipitation_sum[i];
          const humidity = 65; // estimate if not available
          const { score, diseases } = computeDiseaseRisk(tempAvg, rainfall, humidity);

          await supabase.from("weather_data").upsert({
            location: loc.name,
            country: loc.country,
            latitude: loc.lat,
            longitude: loc.lon,
            date: data.daily.time[i],
            temperature_avg: tempAvg,
            temperature_max: data.daily.temperature_2m_max[i],
            temperature_min: data.daily.temperature_2m_min[i],
            rainfall_mm: rainfall,
            humidity_avg: humidity,
            wind_speed_avg: data.daily.wind_speed_10m_max[i],
            disease_risk_score: score,
            risk_diseases: diseases,
          }, { onConflict: "location,date", ignoreDuplicates: false });
        }

        results.push({ location: loc.name, records: days });
      } catch (e) {
        results.push({ location: loc.name, records: 0, error: e.message });
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
