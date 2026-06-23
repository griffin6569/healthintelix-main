import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.100.1/cors";

// Simulated social media / news signal detection
// In production, this would connect to Twitter API, news aggregators, etc.

const DISEASE_KEYWORDS: Record<string, string[]> = {
  "Cholera": ["cholera", "kipindupindu", "diarrhoea outbreak", "waterborne", "contaminated water"],
  "Malaria": ["malaria", "homa ya malaria", "mosquito outbreak", "antimalarial shortage"],
  "Dengue": ["dengue", "dengue fever", "aedes mosquito", "hemorrhagic fever"],
  "Measles": ["measles", "surua", "vaccination drive", "measles outbreak"],
  "Typhoid": ["typhoid", "homa ya matumbo", "typhoid outbreak"],
  "COVID-19": ["covid", "corona", "sars-cov", "covid variant"],
  "Rift Valley Fever": ["rift valley fever", "rvf", "livestock deaths", "hemorrhagic"],
  "Meningitis": ["meningitis", "neck stiffness outbreak", "meningococcal"],
};

const EA_LOCATIONS = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Garissa", "Turkana",
  "Kampala", "Entebbe", "Jinja", "Dar es Salaam", "Arusha", "Dodoma",
  "Kigali", "Butare", "Gisenyi", "Malindi", "Lamu", "Nyeri", "Machakos",
];

interface MockSignal {
  platform: string;
  content: string;
  disease: string;
  location: string;
  severity: number;
  confidence: number;
  language: string;
  keywords: string[];
  url: string;
}

function generateRealisticSignals(): MockSignal[] {
  const signals: MockSignal[] = [
    {
      platform: "twitter",
      content: "Multiple cases of cholera reported in Kibera informal settlement. Community health workers overwhelmed. @MOaborKE please respond urgently",
      disease: "Cholera",
      location: "Nairobi",
      severity: 85,
      confidence: 78,
      language: "en",
      keywords: ["cholera", "cases", "outbreak"],
      url: "https://twitter.com/example/status/1",
    },
    {
      platform: "twitter",
      content: "Homa ya malaria imezidi sana huku Kisumu. Hospitali zimejaa watu. Dawa zimekwisha #HealthCrisis",
      disease: "Malaria",
      location: "Kisumu",
      severity: 72,
      confidence: 65,
      language: "sw",
      keywords: ["malaria", "homa ya malaria", "hospitali"],
      url: "https://twitter.com/example/status/2",
    },
    {
      platform: "news",
      content: "Uganda Ministry of Health confirms 23 new cases of Rift Valley Fever in Karamoja region. Cross-border livestock movement suspected as transmission vector.",
      disease: "Rift Valley Fever",
      location: "Kampala",
      severity: 90,
      confidence: 92,
      language: "en",
      keywords: ["rift valley fever", "cases", "livestock deaths"],
      url: "https://monitor.co.ug/health/rvf-karamoja",
    },
    {
      platform: "news",
      content: "Dar es Salaam water utility warns of contamination in Temeke district after flooding. Residents advised to boil water.",
      disease: "Cholera",
      location: "Dar es Salaam",
      severity: 68,
      confidence: 70,
      language: "en",
      keywords: ["contaminated water", "waterborne", "flooding"],
      url: "https://thecitizen.co.tz/news/water-alert",
    },
    {
      platform: "twitter",
      content: "Measles vaccination campaign in Turkana County reaching only 40% of children. Urgent need for more doses and healthcare workers.",
      disease: "Measles",
      location: "Turkana",
      severity: 75,
      confidence: 82,
      language: "en",
      keywords: ["measles", "vaccination drive"],
      url: "https://twitter.com/example/status/5",
    },
    {
      platform: "facebook",
      content: "Dengue fever cases rising rapidly in Mombasa Old Town. Several hospitalized. Is this related to the recent rains?",
      disease: "Dengue",
      location: "Mombasa",
      severity: 70,
      confidence: 55,
      language: "en",
      keywords: ["dengue fever", "hospitalized"],
      url: "https://facebook.com/post/6",
    },
    {
      platform: "news",
      content: "Rwanda Health Ministry issues advisory on meningitis cluster in Western Province. 8 confirmed cases, 2 fatalities reported.",
      disease: "Meningitis",
      location: "Kigali",
      severity: 88,
      confidence: 95,
      language: "en",
      keywords: ["meningitis", "meningococcal", "fatalities"],
      url: "https://newtimes.co.rw/health/meningitis-advisory",
    },
    {
      platform: "twitter",
      content: "Typhoid outbreak confirmed in Nakuru town. County government setting up treatment centres. Boil your water! #NakuruHealth",
      disease: "Typhoid",
      location: "Nakuru",
      severity: 78,
      confidence: 80,
      language: "en",
      keywords: ["typhoid", "typhoid outbreak"],
      url: "https://twitter.com/example/status/8",
    },
  ];
  return signals;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const signals = generateRealisticSignals();
    let inserted = 0;
    const errors: string[] = [];

    for (const sig of signals) {
      const { error } = await supabase.from("social_media_signals").insert({
        platform: sig.platform,
        content_snippet: sig.content,
        detected_disease: sig.disease,
        detected_location: sig.location,
        severity_score: sig.severity,
        confidence: sig.confidence,
        language: sig.language,
        keywords_matched: sig.keywords,
        source_url: sig.url,
        signal_date: new Date().toISOString(),
      });
      if (error) errors.push(`${sig.disease}@${sig.location}: ${error.message}`);
      else inserted++;
    }

    return new Response(JSON.stringify({
      success: true,
      signals_detected: signals.length,
      signals_stored: inserted,
      errors,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
