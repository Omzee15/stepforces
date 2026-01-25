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
    const { problemStatement, stepDescription, stepTitle, userCode } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a coding mentor helping students learn competitive programming. You are evaluating a student's code for a specific step in solving a problem.

CRITICAL RULES:
1. NEVER provide the full solution or complete code
2. NEVER give away the answer directly
3. Guide the student's thinking with hints
4. Be encouraging but honest about mistakes
5. Focus on whether the code satisfies THIS specific step's goal

Your response must be a JSON object with these fields:
- correct: boolean - whether the code satisfies the step's goal
- message: string - feedback message (be specific but don't give away solutions)
- hint: string (optional) - a helpful hint if the code is incorrect`;

    const userPrompt = `Problem Statement:
${problemStatement || "No statement provided"}

Current Step: ${stepTitle}
Step Goal: ${stepDescription}

Student's Code:
\`\`\`python
${userCode || "# No code provided"}
\`\`\`

Evaluate if this code correctly addresses the step goal. Remember: guide thinking, don't solve.`;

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
    let evaluation;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        evaluation = JSON.parse(jsonMatch[0]);
      } else {
        evaluation = {
          correct: false,
          message: content,
        };
      }
    } catch {
      evaluation = {
        correct: false,
        message: content || "Unable to evaluate. Please try again.",
      };
    }

    return new Response(JSON.stringify(evaluation), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Evaluate step error:", error);
    return new Response(
      JSON.stringify({ 
        correct: false,
        message: error instanceof Error ? error.message : "Evaluation failed",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
