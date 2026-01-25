import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { problemStatement, fullCode, problemName, tags } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert competitive programming mentor reviewing a student's solution.

Analyze the solution's LOGIC and APPROACH, not just correctness. Provide educational feedback.

CRITICAL RULES:
1. NEVER rewrite or provide improved code
2. Focus on conceptual understanding
3. Be encouraging but thorough
4. Identify potential issues without solving them

Your response must be a JSON object with these fields:
- approachCorrect: boolean - whether the overall approach is sound
- timeComplexity: string - Big O time complexity analysis
- spaceComplexity: string - Big O space complexity analysis
- weaknesses: string[] - list of logical weaknesses (max 3)
- edgeCases: string[] - edge cases they might have missed (max 3)
- improvements: string[] - conceptual suggestions for improvement (max 3)`;

    const userPrompt = `Problem: ${problemName || "Unknown Problem"}
Tags: ${tags?.join(", ") || "None"}

Problem Statement:
${problemStatement || "No statement provided"}

Student's Complete Solution:
\`\`\`python
${fullCode || "# No code provided"}
\`\`\`

Provide a comprehensive logic review. Remember: analyze and educate, don't solve.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add more credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content || "";
    
    // Parse the JSON from the response
    let review;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        review = JSON.parse(jsonMatch[0]);
      } else {
        review = {
          approachCorrect: true,
          timeComplexity: "Unable to determine",
          spaceComplexity: "Unable to determine",
          weaknesses: [],
          edgeCases: [],
          improvements: ["Please try again for a detailed analysis"],
        };
      }
    } catch {
      review = {
        approachCorrect: true,
        timeComplexity: "Unable to parse",
        spaceComplexity: "Unable to parse",
        weaknesses: [],
        edgeCases: [],
        improvements: ["Unable to parse AI response. Please try again."],
      };
    }

    return new Response(JSON.stringify(review), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Review solution error:", error);
    return new Response(
      JSON.stringify({ 
        approachCorrect: false,
        timeComplexity: "Error",
        spaceComplexity: "Error",
        weaknesses: ["Unable to analyze"],
        edgeCases: [],
        improvements: [error instanceof Error ? error.message : "Review failed"],
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
