import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callAI(systemPrompt: string, userPrompt: string, retries = 2): Promise<any> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-lite",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          tools: [{
            type: "function",
            function: {
              name: "extract_data",
              description: "Extract structured data from the input",
              parameters: {
                type: "object",
                properties: { result: { type: "object" } },
                required: ["result"],
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "extract_data" } },
        }),
      });

      if (resp.status === 429) {
        console.warn(`Rate limited (attempt ${attempt + 1}), waiting...`);
        await delay(3000 * (attempt + 1));
        continue;
      }

      if (!resp.ok) {
        const errText = await resp.text();
        console.error("AI error:", resp.status, errText);
        throw new Error(`AI gateway error: ${resp.status}`);
      }

      const data = await resp.json();
      const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall) {
        return JSON.parse(toolCall.function.arguments).result;
      }
      const content = data.choices?.[0]?.message?.content;
      if (content) {
        try { return JSON.parse(content); } catch { return { raw: content }; }
      }
      throw new Error("No AI response");
    } catch (e) {
      if (attempt === retries) throw e;
      await delay(2000 * (attempt + 1));
    }
  }
}

async function callAIText(systemPrompt: string, userPrompt: string, retries = 2): Promise<string> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-lite",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (resp.status === 429) {
        console.warn(`Rate limited text (attempt ${attempt + 1}), waiting...`);
        await delay(3000 * (attempt + 1));
        continue;
      }

      if (!resp.ok) {
        const errText = await resp.text();
        console.error("AI text error:", resp.status, errText);
        throw new Error(`AI gateway error: ${resp.status}`);
      }

      const data = await resp.json();
      return data.choices?.[0]?.message?.content || "";
    } catch (e) {
      if (attempt === retries) throw e;
      await delay(2000 * (attempt + 1));
    }
  }
  return "";
}

// Step 1: Ingest articles from sources — process one at a time with delays
async function ingestSources() {
  const { data: sources } = await supabase
    .from("intelligence_sources")
    .select("*")
    .eq("is_active", true);

  if (!sources?.length) return { ingested: 0 };

  let ingested = 0;
  
  // Process max 3 sources per run to avoid rate limits
  const sourcesToProcess = sources.slice(0, 3);

  for (const source of sourcesToProcess) {
    try {
      console.log(`Fetching source: ${source.name} — ${source.url}`);
      
      const resp = await fetch(source.url, {
        headers: { "User-Agent": "HealthIntelix/1.0 PublicHealthMonitor" },
      });
      if (!resp.ok) {
        console.warn(`HTTP ${resp.status} for ${source.name}`);
        continue;
      }

      const html = await resp.text();
      const content = html.substring(0, 10000);

      // Wait between AI calls
      await delay(2000);

      const extracted = await callAI(
        `You are a public health intelligence analyst focused on Kenya and East Africa. Extract health-related articles/bulletins from this web page content. Return an object with an "articles" array. Each article should have: title, url (if found, or null), publish_date (ISO string or null), location_mentioned (default to "Kenya" if not specified), disease_mentioned, summary_text. Focus on content relevant to Kenya, East Africa, or global health threats that could affect Kenya. If the page has general global health content, still extract it but note how it relates to Kenya/East Africa. Always return at least 1 article summarizing the page content even if specific articles aren't clearly separated.`,
        `Source: ${source.name} (${source.source_type}, trust: ${source.trust_level})\nURL: ${source.url}\n\nContent:\n${content}`
      );

      const articles = extracted?.articles || [];
      
      if (articles.length === 0) {
        // Fallback: create a basic article from the page itself
        const { error } = await supabase.from("ingested_articles").insert({
          source_id: source.id,
          title: `Health Update from ${source.name}`,
          url: source.url,
          publish_date: new Date().toISOString(),
          location_mentioned: "Kenya",
          disease_mentioned: null,
          summary_text: content.substring(0, 500).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
          raw_content: content.substring(0, 5000),
          credibility_level: source.trust_level,
          processing_status: "pending",
        });
        if (!error) ingested++;
      } else {
        for (const article of articles) {
          // Check for duplicates by URL
          if (article.url) {
            const { data: existing } = await supabase
              .from("ingested_articles")
              .select("id")
              .eq("url", article.url)
              .limit(1);
            if (existing?.length) continue;
          }

          const { error } = await supabase.from("ingested_articles").insert({
            source_id: source.id,
            title: article.title || `Update from ${source.name}`,
            url: article.url || source.url,
            publish_date: article.publish_date || new Date().toISOString(),
            location_mentioned: article.location_mentioned || "Kenya",
            disease_mentioned: article.disease_mentioned || null,
            summary_text: article.summary_text || null,
            raw_content: content.substring(0, 5000),
            credibility_level: source.trust_level,
            processing_status: "pending",
          });
          if (!error) ingested++;
        }
      }

      // Update last fetched
      await supabase
        .from("intelligence_sources")
        .update({ last_fetched_at: new Date().toISOString() })
        .eq("id", source.id);

      // Delay between sources
      await delay(2000);
    } catch (e) {
      console.error(`Error ingesting ${source.name}:`, e);
    }
  }

  return { ingested };
}

// Step 2: Extract signals from pending articles
async function extractSignals() {
  const { data: articles } = await supabase
    .from("ingested_articles")
    .select("*")
    .eq("processing_status", "pending")
    .limit(10);

  if (!articles?.length) return { extracted: 0 };

  let extracted = 0;
  for (const article of articles) {
    try {
      await delay(1500);
      
      const signal = await callAI(
        `You are a public health intelligence extraction system focused on Kenya and East Africa. Extract structured health intelligence from this article. Return an object with these fields:
- outbreak_title: string (clear descriptive title)
- disease_or_syndrome: string
- affected_location: string (be specific — name the county, city, or region in Kenya if applicable)
- event_date: ISO date string or null
- severity_level: "low" | "medium" | "high" | "critical"
- signal_type: "outbreak" | "cluster" | "alert" | "surveillance" | "risk_signal"
- affected_population: string or null
- symptoms_mentioned: array of strings
- public_health_action: string or null
- confidence_score: number 0-1
- is_official_source: boolean`,
        `Title: ${article.title}\nSource credibility: ${article.credibility_level}\nLocation: ${article.location_mentioned || "Kenya"}\nDisease: ${article.disease_mentioned || "Unknown"}\nSummary: ${article.summary_text || ""}\nContent: ${(article.raw_content || "").substring(0, 5000)}`
      );

      await supabase.from("extracted_signals").insert({
        article_id: article.id,
        outbreak_title: signal.outbreak_title || article.title,
        disease_or_syndrome: signal.disease_or_syndrome || article.disease_mentioned,
        affected_location: signal.affected_location || article.location_mentioned || "Kenya",
        event_date: signal.event_date || null,
        severity_level: signal.severity_level || "low",
        signal_type: signal.signal_type || "risk_signal",
        affected_population: signal.affected_population || null,
        symptoms_mentioned: signal.symptoms_mentioned || [],
        public_health_action: signal.public_health_action || null,
        confidence_score: signal.confidence_score || 0.5,
        is_official_source: signal.is_official_source || false,
      });

      await supabase
        .from("ingested_articles")
        .update({ processing_status: "processed" })
        .eq("id", article.id);

      extracted++;
    } catch (e) {
      console.error(`Error extracting signal from article ${article.id}:`, e);
      await supabase
        .from("ingested_articles")
        .update({ processing_status: "failed" })
        .eq("id", article.id);
    }
  }

  return { extracted };
}

// Step 3: Cluster similar signals
async function clusterSignals() {
  const { data: unclustered } = await supabase
    .from("extracted_signals")
    .select("*")
    .is("cluster_id", null)
    .limit(30);

  if (!unclustered?.length) return { clustered: 0 };

  // If few signals, create clusters directly without AI to avoid ID mismatch issues
  if (unclustered.length <= 3) {
    let clustered = 0;
    // Group by disease+location
    const groups: Record<string, typeof unclustered> = {};
    for (const s of unclustered) {
      const key = `${(s.disease_or_syndrome || "unknown").toLowerCase()}_${(s.affected_location || "kenya").toLowerCase()}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    }
    for (const [, signals] of Object.entries(groups)) {
      const rep = signals[0];
      // Check if a matching cluster already exists
      const { data: existingCluster } = await supabase
        .from("incident_clusters")
        .select("*")
        .ilike("disease", rep.disease_or_syndrome || "")
        .ilike("location", rep.affected_location || "")
        .limit(1);

      let clusterId: string;
      if (existingCluster?.length) {
        clusterId = existingCluster[0].id;
        await supabase.from("incident_clusters").update({
          signal_count: (existingCluster[0].signal_count || 0) + signals.length,
          latest_date: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }).eq("id", clusterId);
      } else {
        const { data: newCluster } = await supabase
          .from("incident_clusters")
          .insert({
            title: rep.outbreak_title || `${rep.disease_or_syndrome || "Health"} — ${rep.affected_location || "Kenya"}`,
            disease: rep.disease_or_syndrome,
            location: rep.affected_location || "Kenya",
            severity_level: rep.severity_level || "low",
            signal_count: signals.length,
            earliest_date: new Date().toISOString(),
            latest_date: new Date().toISOString(),
          })
          .select("id")
          .single();
        if (!newCluster) continue;
        clusterId = newCluster.id;
      }
      for (const s of signals) {
        await supabase.from("extracted_signals").update({ cluster_id: clusterId }).eq("id", s.id);
        clustered++;
      }
    }
    return { clustered };
  }

  const { data: existingClusters } = await supabase
    .from("incident_clusters")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);

  await delay(1500);

  const clusteringResult = await callAI(
    `You are a public health intelligence clustering system for Kenya. Group related health signals into incident clusters. Signals about the same disease in the same location/region should be grouped together. Return an object with "clusters" array where each cluster has:
- cluster_title: string (descriptive, e.g. "Cholera Outbreak — Kisumu County")
- disease: string
- location: string (Kenya-specific if possible)
- severity_level: "low" | "medium" | "high" | "critical"
- signal_ids: array of signal IDs that belong to this cluster
- existing_cluster_id: ID of an existing cluster to merge into, or null for new cluster

Existing clusters: ${JSON.stringify((existingClusters || []).map(c => ({ id: c.id, title: c.title, disease: c.disease, location: c.location })))}`,
    `Unclustered signals:\n${JSON.stringify(unclustered.map(s => ({ id: s.id, title: s.outbreak_title, disease: s.disease_or_syndrome, location: s.affected_location, date: s.event_date, severity: s.severity_level })))}`
  );

  let clustered = 0;
  const clusters = clusteringResult?.clusters || [];

  for (const cluster of clusters) {
    let clusterId: string;

    if (cluster.existing_cluster_id) {
      clusterId = cluster.existing_cluster_id;
      await supabase
        .from("incident_clusters")
        .update({
          severity_level: cluster.severity_level,
          latest_date: new Date().toISOString(),
          signal_count: (existingClusters?.find(c => c.id === clusterId)?.signal_count || 0) + (cluster.signal_ids?.length || 0),
          updated_at: new Date().toISOString(),
        })
        .eq("id", clusterId);
    } else {
      const { data: newCluster } = await supabase
        .from("incident_clusters")
        .insert({
          title: cluster.cluster_title || "Health Incident — Kenya",
          disease: cluster.disease,
          location: cluster.location || "Kenya",
          severity_level: cluster.severity_level || "low",
          signal_count: cluster.signal_ids?.length || 0,
          earliest_date: new Date().toISOString(),
          latest_date: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (!newCluster) continue;
      clusterId = newCluster.id;
    }

    for (const signalId of (cluster.signal_ids || [])) {
      await supabase
        .from("extracted_signals")
        .update({ cluster_id: clusterId })
        .eq("id", signalId);
      clustered++;
    }
  }

  return { clustered };
}

// Step 4: Generate draft reports from clusters
async function generateReports() {
  const { data: clusters } = await supabase
    .from("incident_clusters")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (!clusters?.length) return { generated: 0 };

  const { data: existingReports } = await supabase
    .from("intelligence_reports")
    .select("cluster_id")
    .in("cluster_id", clusters.map(c => c.id));

  const reportedClusterIds = new Set((existingReports || []).map(r => r.cluster_id));
  const newClusters = clusters.filter(c => !reportedClusterIds.has(c.id));

  if (!newClusters.length) return { generated: 0 };

  let generated = 0;
  for (const cluster of newClusters) {
    const { data: signals } = await supabase
      .from("extracted_signals")
      .select("*, ingested_articles(title, url, credibility_level, summary_text)")
      .eq("cluster_id", cluster.id);

    if (!signals?.length) continue;

    const sourcesUsed = signals
      .map(s => (s as any).ingested_articles?.url)
      .filter(Boolean);

    await delay(2000);

    const reportContent = await callAIText(
      `You are a senior public health intelligence report writer for HealthIntelix, focused on Kenya. Write a professional, evidence-based verified health intelligence report. The report should be:
- Official and concise
- Evidence-based with source references
- Focused on Kenya/East Africa context
- Written in neutral, non-sensational language
- NOT providing individual medical diagnosis

Write the report with these sections (use the section names as plain headings followed by a colon, then the content on the next line — NO markdown, NO hashtags, NO asterisks, NO bold markers):

EXECUTIVE SUMMARY:
(2-3 sentences)

SITUATION OVERVIEW:
(paragraph)

TIMELINE OF EVENTS:
(paragraph)

AFFECTED AREAS AND POPULATIONS:
(paragraph)

RISK ASSESSMENT:
(paragraph)

RECOMMENDED PUBLIC HEALTH INTERPRETATION:
(paragraph)

SOURCE REFERENCES:
(list sources as plain numbered lines, e.g. 1. Source Name — URL)

IMPORTANT: Output ONLY plain text. Do NOT use any markdown formatting such as #, ##, **, *, -, or bullet points with dashes. Use numbered lists where needed. Use line breaks to separate sections.`,
      `Cluster: ${cluster.title}
Disease: ${cluster.disease}
Location: ${cluster.location}
Severity: ${cluster.severity_level}
Signal count: ${cluster.signal_count}

Supporting signals:
${JSON.stringify(signals.map(s => ({
  title: s.outbreak_title,
  disease: s.disease_or_syndrome,
  location: s.affected_location,
  severity: s.severity_level,
  type: s.signal_type,
  confidence: s.confidence_score,
  symptoms: s.symptoms_mentioned,
  action: s.public_health_action,
  source_title: (s as any).ingested_articles?.title,
  source_url: (s as any).ingested_articles?.url,
  credibility: (s as any).ingested_articles?.credibility_level,
})), null, 2)}`
    );

    await delay(1500);

    const interpretation = await callAIText(
      `You are a public health analyst for Kenya. Based on the following health intelligence report, provide a brief (2-3 sentence) recommended public health interpretation. Be evidence-based and measured.`,
      reportContent
    );

    const avgConfidence = signals.reduce((acc, s) => acc + (s.confidence_score || 0), 0) / signals.length;

    const { error } = await supabase.from("intelligence_reports").insert({
      cluster_id: cluster.id,
      title: cluster.title || "Health Intelligence Report — Kenya",
      affected_location: cluster.location || "Kenya",
      disease_or_event: cluster.disease,
      timeline: `First reported: ${cluster.earliest_date || "Unknown"} — Latest update: ${cluster.latest_date || new Date().toISOString()}`,
      severity_level: cluster.severity_level || "low",
      sources_used: sourcesUsed,
      source_count: sourcesUsed.length,
      confidence_rating: avgConfidence > 0.7 ? "high" : avgConfidence > 0.4 ? "moderate" : "low",
      ai_summary: reportContent,
      recommended_interpretation: interpretation,
      status: "pending_verification",
    });

    if (!error) {
      generated++;
      const { data: report } = await supabase
        .from("intelligence_reports")
        .select("id")
        .eq("cluster_id", cluster.id)
        .single();
      if (report) {
        await supabase.from("report_status_history").insert({
          report_id: report.id,
          previous_status: null,
          new_status: "pending_verification",
        });
      }
    }
  }

  return { generated };
}

// Generate a public-friendly summary
async function generatePublicSummary(body: any) {
  const { summary, title, location, disease } = body;
  if (!summary) throw new Error("No summary provided");

  const publicSummary = await callAIText(
    `You are a public health communicator for HealthIntelix Kenya. Rewrite a technical health intelligence report into a short, clear summary that ordinary Kenyans can easily understand.

Rules:
- Use simple, everyday language — no medical jargon
- Keep it to 3-5 sentences maximum
- Explain what is happening, where, and what people should know
- Include practical guidance if relevant
- Be reassuring but honest
- Write in a caring, informative tone
- Output ONLY plain text — do NOT use markdown formatting (no #, ##, **, *, -, etc.)`,
    `Title: ${title}\nLocation: ${location || "Kenya"}\nDisease/Event: ${disease || "Not specified"}\n\nFull Technical Report:\n${summary}`
  );

  return { public_summary: publicSummary };
}

// Manual article ingestion
async function ingestManual(body: any) {
  const { title, url, content, location, disease } = body;

  const { data: article, error } = await supabase.from("ingested_articles").insert({
    title: title || "Manual Entry",
    url: url || null,
    summary_text: content?.substring(0, 1000) || null,
    raw_content: content || null,
    location_mentioned: location || "Kenya",
    disease_mentioned: disease || null,
    credibility_level: "medium",
    processing_status: "pending",
  }).select("id").single();

  if (error) throw error;
  return { article_id: article.id };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, ...body } = await req.json();

    let result;
    switch (action) {
      case "ingest":
        result = await ingestSources();
        break;
      case "extract":
        result = await extractSignals();
        break;
      case "cluster":
        result = await clusterSignals();
        break;
      case "generate":
        result = await generateReports();
        break;
      case "full_pipeline": {
        const ingestResult = await ingestSources();
        const extractResult = await extractSignals();
        const clusterResult = await clusterSignals();
        const generateResult = await generateReports();
        result = { ...ingestResult, ...extractResult, ...clusterResult, ...generateResult };
        break;
      }
      case "ingest_manual":
        result = await ingestManual(body);
        break;
      case "generate_public_summary":
        result = await generatePublicSummary(body);
        break;
      default:
        return new Response(JSON.stringify({ error: "Invalid action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    return new Response(JSON.stringify({ success: true, ...result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Pipeline error:", e);
    const status = (e as any)?.status === 429 ? 429 : (e as any)?.status === 402 ? 402 : 500;
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Pipeline error" }),
      { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
