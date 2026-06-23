import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.100.1/cors";

// ─── Shared Helpers ───

interface RawAsset {
  name?: string;
  type?: string;
  status?: string;
  condition?: number;
  health_score?: number;
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
  lon?: number;
  last_inspection?: string;
  external_id?: string;
  id?: string;
  [key: string]: unknown;
}

interface TransformedAsset {
  name: string;
  type: string;
  status: string;
  health_score: number;
  latitude: number | null;
  longitude: number | null;
  last_inspection: string | null;
  source_system: string;
  external_id: string;
  source_last_updated: string;
  data_confidence: number;
}

function validateCoordinates(lat: unknown, lon: unknown): { lat: number; lon: number } | null {
  const la = Number(lat);
  const lo = Number(lon);
  if (isNaN(la) || isNaN(lo)) return null;
  if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
  return { lat: la, lon: lo };
}

function deriveStatus(score: number): string {
  if (score >= 70) return "operational";
  if (score >= 40) return "degraded";
  return "critical";
}

function assignConfidenceScore(asset: RawAsset): number {
  let score = 30; // base
  if (asset.name) score += 15;
  if (asset.latitude || asset.lat) score += 20;
  if (asset.last_inspection) score += 15;
  if (asset.status || asset.condition !== undefined || asset.health_score !== undefined) score += 20;
  return Math.min(score, 100);
}

function transformToAsset(raw: RawAsset, sourceSystem: string): TransformedAsset | null {
  const coords = validateCoordinates(
    raw.latitude ?? raw.lat,
    raw.longitude ?? raw.lng ?? raw.lon
  );

  const healthScore = raw.health_score ?? raw.condition ?? 50;
  const status = raw.status ?? deriveStatus(healthScore);
  const extId = raw.external_id ?? raw.id ?? crypto.randomUUID();

  if (!raw.name) return null;

  return {
    name: String(raw.name),
    type: String(raw.type ?? "road"),
    status,
    health_score: Math.max(0, Math.min(100, Number(healthScore))),
    latitude: coords?.lat ?? null,
    longitude: coords?.lon ?? null,
    last_inspection: raw.last_inspection ?? null,
    source_system: sourceSystem,
    external_id: String(extId),
    source_last_updated: new Date().toISOString(),
    data_confidence: assignConfidenceScore(raw),
  };
}

function deduplicateByLocation(assets: TransformedAsset[], thresholdKm = 0.05): TransformedAsset[] {
  const result: TransformedAsset[] = [];
  for (const asset of assets) {
    if (!asset.latitude || !asset.longitude) {
      result.push(asset);
      continue;
    }
    const isDup = result.some((existing) => {
      if (!existing.latitude || !existing.longitude) return false;
      const dlat = existing.latitude - asset.latitude!;
      const dlon = existing.longitude - asset.longitude!;
      const dist = Math.sqrt(dlat * dlat + dlon * dlon) * 111; // rough km
      return dist < thresholdKm && existing.name === asset.name;
    });
    if (!isDup) result.push(asset);
  }
  return result;
}

// ─── Mock data generators for demo sources ───

function generateKRBRoads(): RawAsset[] {
  return [
    { name: "Nairobi-Mombasa Highway A109", type: "road", id: "krb-001", condition: 72, latitude: -1.286389, longitude: 36.817223, last_inspection: "2026-01-15T00:00:00Z" },
    { name: "Thika Superhighway A2", type: "road", id: "krb-002", condition: 85, latitude: -1.219, longitude: 36.886, last_inspection: "2026-02-20T00:00:00Z" },
    { name: "Mombasa Road B8", type: "road", id: "krb-003", condition: 45, latitude: -1.32, longitude: 36.83, last_inspection: "2025-11-10T00:00:00Z" },
    { name: "Kisumu-Busia Road A1", type: "road", id: "krb-004", condition: 38, latitude: -0.091, longitude: 34.768, last_inspection: "2025-09-05T00:00:00Z" },
    { name: "Nyeri-Nanyuki Road B5", type: "road", id: "krb-005", condition: 62, latitude: -0.421, longitude: 36.951, last_inspection: "2026-03-01T00:00:00Z" },
    { name: "Eldoret-Webuye Road A104", type: "road", id: "krb-006", condition: 55, latitude: 0.514, longitude: 35.269, last_inspection: "2025-12-18T00:00:00Z" },
  ];
}

function generateCountyAssets(): RawAsset[] {
  return [
    { name: "Nairobi Water Main Pipeline", type: "water", id: "county-w01", health_score: 68, latitude: -1.292, longitude: 36.821 },
    { name: "Mombasa Bridge Nyali", type: "bridge", id: "county-b01", health_score: 75, latitude: -4.035, longitude: 39.676, last_inspection: "2026-01-28T00:00:00Z" },
    { name: "Kisumu Power Grid Sector 3", type: "power", id: "county-p01", health_score: 42, latitude: -0.102, longitude: 34.752 },
    { name: "Nakuru Sewage Treatment Plant", type: "sewage", id: "county-s01", health_score: 33, latitude: -0.303, longitude: 36.08, last_inspection: "2025-08-14T00:00:00Z" },
    { name: "Machakos County Hall", type: "building", id: "county-b02", health_score: 81, latitude: -1.517, longitude: 37.263 },
  ];
}

function generatePublicWorks(): RawAsset[] {
  return [
    { name: "Lamu Port Access Road Project", type: "road", id: "pw-001", condition: 90, latitude: -2.271, longitude: 40.902, last_inspection: "2026-03-20T00:00:00Z" },
    { name: "Garissa Bridge Rehabilitation", type: "bridge", id: "pw-002", condition: 25, latitude: -0.453, longitude: 39.646, last_inspection: "2026-02-10T00:00:00Z" },
    { name: "Turkana Water Borehole Network", type: "water", id: "pw-003", condition: 58, latitude: 3.119, longitude: 35.597 },
  ];
}

// ─── Main Handler ───

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Verify admin role
    if (authHeader) {
      const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error } = await anonClient.auth.getUser(token);
      if (error || !user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      if (!roleData?.length) {
        return new Response(JSON.stringify({ error: "Admin access required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    const body = await req.json().catch(() => ({}));
    const sourceType = body.source_type ?? "all"; // "krb", "county", "public_works", "all"
    const sourceId = body.source_id; // optional external_data_sources.id

    const results: { source: string; processed: number; errors: string[] }[] = [];

    const syncSource = async (sourceName: string, rawAssets: RawAsset[]) => {
      const errors: string[] = [];
      const transformed = rawAssets
        .map((r) => transformToAsset(r, sourceName))
        .filter((a): a is TransformedAsset => a !== null);

      const deduped = deduplicateByLocation(transformed);

      for (const asset of deduped) {
        const { error } = await supabase.from("infrastructure_assets").upsert(asset, {
          onConflict: "source_system,external_id",
        });
        if (error) errors.push(`${asset.external_id}: ${error.message}`);
      }

      // Log sync
      if (sourceId) {
        await supabase.from("external_sync_logs").insert({
          source_id: sourceId,
          status: errors.length ? "failed" : "success",
          records_processed: deduped.length,
          error_message: errors.length ? errors.join("; ") : null,
        });
        await supabase.from("external_data_sources").update({
          last_synced: new Date().toISOString(),
          records_count: deduped.length,
        }).eq("id", sourceId);
      }

      results.push({ source: sourceName, processed: deduped.length, errors });
    };

    if (sourceType === "krb" || sourceType === "all") {
      await syncSource("krb", generateKRBRoads());
    }
    if (sourceType === "county" || sourceType === "all") {
      await syncSource("county_api", generateCountyAssets());
    }
    if (sourceType === "public_works" || sourceType === "all") {
      await syncSource("public_works", generatePublicWorks());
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
