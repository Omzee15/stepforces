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
    const { problemStatement, problemName, inputSpec, outputSpec, samples } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a coding mentor that helps students learn competitive programming step by step.

Your task is to analyze a problem and break it down into MOLECULAR, extremely granular steps for solving it in Python.

CRITICAL RULES:
1. Generate 5-10 very small, atomic steps - each step should be ONE tiny action
2. Break complex logic into the smallest possible pieces
3. First step is ALWAYS about reading/taking input
4. Include steps for basic operations like variable creation, comparisons, etc.
5. Hints should be ONE LINE ONLY - subtle, guiding hints that make students think
6. Never reveal the solution or algorithm directly
7. Focus on thinking process, not code
8. Include a simple explanation of what the problem is asking in plain English

MOLECULAR STEP EXAMPLES for a simple problem:
- Step 1: "Take the input" - Read the number from user
- Step 2: "Store the value" - Save it in a variable  
- Step 3: "Think about the condition" - What check do we need?
- Step 4: "Write the check" - Implement the conditional logic
- Step 5: "Handle true case" - What to output if condition is met
- Step 6: "Handle false case" - What to output otherwise

Your response MUST be a valid JSON object with this exact structure:
{
  "simple_explanation": "A 1-2 sentence plain English explanation of what the problem is really asking, written for beginners",
  "steps": [
    {
      "step_number": 1,
      "title": "Short step title (2-4 words)",
      "guiding_question": "A question to guide the student's thinking",
      "hint": "A subtle one-liner hint (max 15 words)"
    }
  ]
}`;

    const userPrompt = `Analyze this competitive programming problem and generate step-by-step guidance:

Problem: ${problemName}

Statement:
${problemStatement || "No statement provided"}

Input Specification:
${inputSpec || "No input specification"}

Output Specification:
${outputSpec || "No output specification"}

Sample Cases:
${JSON.stringify(samples || [])}

Generate a JSON with steps to guide a student through solving this problem. Remember: subtle hints only, no solutions!`;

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
        temperature: 0.4,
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
    let stepsData;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        stepsData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Parse error:", parseError, "Content:", content);
      // Return fallback steps
      stepsData = {
        steps: [
          { step_number: 1, title: "Understand the Problem", guiding_question: "What is the problem asking for?", hint: "Read the problem statement carefully." },
          { step_number: 2, title: "Parse Input", guiding_question: "How will you read the input?", hint: "Use input() and appropriate parsing." },
          { step_number: 3, title: "Design Solution", guiding_question: "What approach will solve this?", hint: "Think about the mathematical relationship." },
          { step_number: 4, title: "Implement Logic", guiding_question: "How do you translate your idea to code?", hint: "Start with the core calculation." },
          { step_number: 5, title: "Output Result", guiding_question: "Does the output match requirements?", hint: "Check the expected format." },
        ]
      };
    }

    return new Response(JSON.stringify(stepsData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Generate steps error:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to generate steps",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
