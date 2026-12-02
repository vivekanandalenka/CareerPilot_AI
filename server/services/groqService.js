
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const analyzeResume = async (resumeText) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Groq API key is missing");
  }

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",

    messages: [
      {
        role: "system",
        content: `
You are an expert technical recruiter and resume analyst.

Analyze the provided resume and return ONLY valid JSON.

Use exactly this structure:
{
  "score": 0,
  "summary": "Short resume summary",
  "skills": ["Skill 1", "Skill 2"],
  "strengths": ["Strength 1"],
  "weaknesses": ["Weakness 1"],
  "suggestions": ["Suggestion 1"],
  "recommendedRoles": ["Role 1"]
}

Rules:
- Score must be between 0 and 100.
- Evaluate skills, experience, projects, education and presentation.
- Do not invent qualifications or experience.
- Be constructive and specific.
- Return valid JSON without Markdown fences.
`
      },
      {
        role: "user",
        content: `Analyze this resume:\n\n${resumeText}`
      }
    ],

    temperature: 0.3,
    max_tokens: 2000
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty response");
  }

  const cleanedContent = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const result = JSON.parse(cleanedContent);

  if (
    typeof result.score !== "number" ||
    result.score < 0 ||
    result.score > 100
  ) {
    throw new Error("Invalid resume score returned by AI");
  }

  const arrayFields = [
    "skills",
    "strengths",
    "weaknesses",
    "suggestions",
    "recommendedRoles"
  ];

  for (const field of arrayFields) {
    if (!Array.isArray(result[field])) {
      throw new Error(`Invalid AI response: ${field} must be an array`);
    }
  }

  return {
    score: result.score,
    summary: String(result.summary || ""),
    skills: result.skills,
    strengths: result.strengths,
    weaknesses: result.weaknesses,
    suggestions: result.suggestions,
    recommendedRoles: result.recommendedRoles
  };
};

export default analyzeResume;
