import { GoogleGenerativeAI } from "@google/generative-ai";
import { Problem } from "@/types/problem";

/**
 * Google Gemini API Integration
 * 
 * This module provides functionality to:
 * 1. Initialize the Gemini API with the API key from environment variables
 * 2. Generate complete solutions for competitive programming problems
 * 3. Provide detailed explanations and code for each problem
 */

const GEMINI_API_KEY = import.meta.env.VITE_GOOGLE_GEMINI_API_KEY;

// Initialize the Gemini API client
let genAI: GoogleGenerativeAI | null = null;

if (GEMINI_API_KEY && GEMINI_API_KEY !== "your_gemini_api_key_here") {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
} else {
  console.warn("Google Gemini API key not configured. Solution generation will not work.");
}

export interface GeneratedSolution {
  code: string;
  explanation: string;
  approach: string;
  complexity: {
    time: string;
    space: string;
  };
}

/**
 * Generates a complete solution for a given problem using Google Gemini
 * 
 * @param problem - The problem object containing all problem details
 * @returns Promise<GeneratedSolution> - The generated solution with code and explanation
 */
export async function generateSolution(problem: Problem): Promise<GeneratedSolution> {
  if (!genAI) {
    throw new Error("Gemini API is not configured. Please add VITE_GOOGLE_GEMINI_API_KEY to your .env file.");
  }

  try {
    // Use Gemini Flash model for fast responses
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an expert competitive programming mentor. Generate a complete, well-explained solution for this problem.

Problem: ${problem.name}
Rating: ${problem.rating || "Not rated"}
Tags: ${problem.tags.join(", ")}

Problem Statement:
${problem.statement || "No statement provided"}

Input Specification:
${problem.input_spec || "No input specification"}

Output Specification:
${problem.output_spec || "No output specification"}

Sample Test Cases:
${problem.samples.map((sample, i) => `
Example ${i + 1}:
Input: ${sample.input}
Output: ${sample.output}
`).join("\n")}

Please provide:
1. A clear explanation of the approach (2-3 paragraphs)
2. The complete working Python solution
3. Time and space complexity analysis

Format your response as JSON with this structure:
{
  "approach": "High-level explanation of the solution strategy",
  "explanation": "Detailed step-by-step explanation",
  "code": "Complete Python code solution",
  "complexity": {
    "time": "Time complexity in Big-O notation",
    "space": "Space complexity in Big-O notation"
  }
}

Make sure the code is production-ready, well-commented, and handles all edge cases.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON from the response
    let solutionData: GeneratedSolution;
    try {
      // Extract JSON if it's wrapped in markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/) || text.match(/(\{[\s\S]*\})/);
      if (jsonMatch) {
        solutionData = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      // If parsing fails, create a structured response from the text
      console.warn("Failed to parse JSON, creating fallback structure:", parseError);
      
      // Try to extract code blocks
      const codeMatch = text.match(/```python\s*([\s\S]*?)\s*```/);
      const code = codeMatch ? codeMatch[1] : "# Solution not available in expected format\n" + text;
      
      solutionData = {
        approach: "The solution approach is detailed in the explanation below.",
        explanation: text,
        code: code,
        complexity: {
          time: "To be analyzed",
          space: "To be analyzed"
        }
      };
    }

    return solutionData;
  } catch (error) {
    console.error("Error generating solution with Gemini:", error);
    throw new Error(
      error instanceof Error 
        ? `Failed to generate solution: ${error.message}` 
        : "Failed to generate solution. Please try again."
    );
  }
}

/**
 * Checks if the Gemini API is properly configured
 * @returns boolean - True if API key is configured and valid
 */
export function isGeminiConfigured(): boolean {
  return genAI !== null;
}
