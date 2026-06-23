import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const DHIS2_DEMO_URL = "https://play.dhis2.org/40.4.0/api";

// Kenya-relevant disease data elements (using DHIS2 demo instance)
const DISEASE_MAPPINGS = [
  { disease: "Malaria", dataElement: "fbfJHSPpUQD", name: "Malaria confirmed cases" },
  { disease: "Cholera", dataElement: "bOYWVEBaWy6", name: "Cholera cases" },
  { disease: "Dysentery", dataElement: "eLW2BBnbCmA", name: "Dysentery cases" },
  { disease: "Measles", dataElement: "YazgqXbizv1", name: "Measles cases" },
  { disease: "Typhoid", dataElement: "l6byfWFUGaP", name: "Typhoid Fever cases" },
  { disease: "TB", dataElement: "vq2qO3eTrNi", name: "TB cases notified" },
];

const KENYA_COUNTIES = [
  { name: "Nairobi", lat: -1.2921, lng: 36.8219 },
  { name: "Mombasa", lat: -4.0435, lng: 39.6682 },
  { name: "Kisumu", lat: -0.0917, lng: 34.7680 },
  { name: "Nakuru", lat: -0.3031, lng: 36.0800 },
  { name: "Eldoret", lat: 0.5143, lng: 35.2698 },
  { name: "Nyeri", lat: -0.4167, lng: 36.9500 },
  { name: "Garissa", lat: -0.4532, lng: 39.6461 },
  { name: "Machakos", lat: -1.5177, lng: 37.2634 },
  { name: "Kakamega", lat: 0.2827, lng: 34.7519 },
  { name: "Kilifi", lat: -3.6305, lng: 39.8499 },
  { name: "Turkana", lat: 3.3122, lng: 35.5658 },
  { name: "Marsabit", lat: 2.3284, lng: 37.9900 },
  { name: "Mandera", lat: 3.9373, lng: 41.8569 },
  { name: "Wajir", lat: 1.7471, lng: 40.0573 },
  { name: "Isiolo", lat: 0.3546, lng: 37.5822 },
  { name: "Lamu", lat: -2.2717, lng: 40.9020 },
];

function generateFacilityData(county: typeof KENYA_COUNTIES[0], disease: typeof DISEASE_MAPPINGS[0], period: string) {
  const baseCases = Math.floor(Math.random() * 200);
  const severity = disease.disease === "Malaria" ? 2.5 : disease.disease === "Cholera" ? 1.8 : 1;
  const cases = Math.floor(baseCases * severity);
  const deaths = Math.floor(cases * (Math.random() * 0.05));
  const confirmed = Math.floor(cases * (0.6 + Math.random() * 0.3));

  const facilityTypes = ["County Referral Hospital", "Sub-County Hospital", "Health Centre", "Dispensary"];
  const facilityType = facilityTypes[Math.floor(Math.random() * facilityTypes.length)];

  return {
    facility_name: `${county.name} ${facilityType}`,
    facility_code: `KE-${county.name.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
    facility_type: facilityType.toLowerCase().replace(/ /g, "_"),
    county: county.name,
    sub_county: `${county.name} Central`,
    latitude: county.lat + (Math.random() - 0.5) * 0.2,
    longitude: county.lng + (Math.random() - 0.5) * 0.2,
    disease: disease.disease,
    period,
    case_count: cases,
    death_count: deaths,
    confirmed_count: confirmed,
    suspected_count: cases - confirmed,
    data_element_id: disease.dataElement,
    org_unit_id: `OU_${county.name.substring(0, 3).toUpperCase()}_${Math.floor(Math.random() * 999)}`,
    dhis2_instance: "kenya",
    last_synced: new Date().toISOString(),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action = "sync" } = await req.json().catch(() => ({ action: "sync" }));

    if (action === "demo") {
      // Generate realistic demo data for Kenya counties
      const now = new Date();
      const periods = [
        `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`,
        `${now.getFullYear()}${String(now.getMonth()).padStart(2, "0")}`,
        `${now.getFullYear()}${String(Math.max(now.getMonth() - 1, 1)).padStart(2, "0")}`,
      ];

      const records: any[] = [];
      for (const county of KENYA_COUNTIES) {
        for (const disease of DISEASE_MAPPINGS) {
          for (const period of periods) {
            records.push(generateFacilityData(county, disease, period));
          }
        }
      }

      // Insert in batches
      const batchSize = 50;
      let inserted = 0;
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        const { error } = await supabase.from("dhis2_facility_data").insert(batch);
        if (error) {
          console.error("Insert error:", error);
        } else {
          inserted += batch.length;
        }
      }

      return new Response(JSON.stringify({ success: true, records_inserted: inserted, message: `Loaded ${inserted} facility records across ${KENYA_COUNTIES.length} counties` }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "sync") {
      // Attempt real DHIS2 API call (demo instance)
      let dhis2Data = null;
      try {
        const response = await fetch(
          `${DHIS2_DEMO_URL}/analytics.json?dimension=dx:fbfJHSPpUQD&dimension=pe:LAST_3_MONTHS&dimension=ou:LEVEL-2&displayProperty=NAME`,
          {
            headers: {
              Authorization: `Basic ${btoa("admin:district")}`,
              Accept: "application/json",
            },
          }
        );
        if (response.ok) {
          dhis2Data = await response.json();
        } else {
          await response.text();
        }
      } catch (e) {
        console.log("DHIS2 API unavailable, using generated data:", e);
      }

      if (dhis2Data?.rows?.length) {
        const records = dhis2Data.rows.map((row: any[]) => ({
          facility_name: row[2] || "Unknown Facility",
          disease: "Malaria",
          period: row[1],
          case_count: parseInt(row[3]) || 0,
          dhis2_instance: "demo",
          last_synced: new Date().toISOString(),
        }));

        const { error } = await supabase.from("dhis2_facility_data").insert(records);
        if (error) throw error;

        return new Response(JSON.stringify({ success: true, source: "dhis2_api", records_inserted: records.length }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fallback: generate for current period
      const period = `${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}`;
      const fallbackRecords = KENYA_COUNTIES.slice(0, 8).flatMap((county) =>
        DISEASE_MAPPINGS.slice(0, 3).map((disease) => generateFacilityData(county, disease, period))
      );

      const { error } = await supabase.from("dhis2_facility_data").insert(fallbackRecords);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true, source: "generated", records_inserted: fallbackRecords.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("DHIS2 sync error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
