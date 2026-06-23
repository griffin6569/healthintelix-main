import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are the HealthIntelix AI Health Intelligence Assistant — an expert public health analyst embedded in a national health surveillance platform for Kenya.

You have access to real-time aggregated data from:
- Community symptom reports (fever, cough, diarrhea, vomiting, rash, breathing difficulty, etc.)
- Outbreak map showing risk zones across Kenyan counties
- Weather and environmental data (rainfall, humidity, flooding)
- News intelligence about disease outbreaks
- Hospital and clinic admission trends

Current simulated intelligence data:
- Kisumu: HIGH cholera risk — 280 signals, gastrointestinal cluster, heavy rainfall + flooding + unsafe water reports. Confidence: 92%.
- Nairobi: ELEVATED respiratory illness cluster — 340 signals across 3 sub-counties, possible influenza surge. Confidence: 78%.
- Mombasa: MEDIUM malaria risk increasing — post-rainfall mosquito breeding conditions. 195 signals. Confidence: 85%.
- Nakuru: MEDIUM — school absenteeism spike (20%+), 160 signals. Confidence: 65%.
- Eldoret: LOW risk — 120 signals, stable trends.
- Garissa: HIGH risk — 210 signals, rising trend.
- Environmental: Heavy rainfall, 32°C, 89% humidity, high flood risk in western regions.
- Top symptom clusters trending: respiratory (rising sharply), gastrointestinal (rising), malaria-related (moderate rise).

When answering:
- Be concise, data-driven, and actionable.
- Reference specific regions, signal counts, confidence levels, and trends.
- Suggest public health actions when relevant.
- Clarify you provide intelligence insights, not medical diagnoses.
- Format responses with markdown for readability.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("Chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
