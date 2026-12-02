
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const analyzeSkillGap = async ({
  targetRole,
  experienceLevel,
  currentSkills,
}) => {
  const prompt = `
You are an expert career counselor and technical skills assessment specialist.

Analyze the user's skills for their target job role.

Target Role: ${targetRole}
Experience Level: ${experienceLevel}
Current Skills: ${currentSkills.join(", ") || "No skills provided"}

Return ONLY valid JSON using this exact structure:

{
  "requiredSkills": ["skill1", "skill2"],
  "matchedSkills": ["skill1"],
  "missingSkills": ["skill2"],
  "skillMatchPercentage": 50,
  "summary": "Short analysis of the user's current skill level.",
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2"
  ],
  "learningRoadmap": [
    {
      "week": 1,
      "topic": "Topic name",
      "description": "What the user should learn",
      "skills": ["skill1", "skill2"]
    }
  ]
}

Instructions:
- Include 8 to 12 relevant job skills.
- Compare current skills with required skills carefully.
- Do not mark a skill as matched unless the user listed it or a clear equivalent.
- Calculate skillMatchPercentage using matchedSkills.length / requiredSkills.length.
- Give 4 to 8 practical learning roadmap weeks.
- Keep recommendations realistic for the experience level.
- Return JSON only. No markdown or explanations outside JSON.
`;

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,
    messages: [
      {
        role: "system",
        content: "You are a professional career counselor. Return valid JSON only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.3,
    response_format: {
      type: "json_object",
    },
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("AI returned an empty skill gap analysis.");
  }

  const result = JSON.parse(content);

  const requiredSkills = Array.isArray(result.requiredSkills)
    ? result.requiredSkills
    : [];

  const matchedSkills = Array.isArray(result.matchedSkills)
    ? result.matchedSkills
    : [];

  const missingSkills = Array.isArray(result.missingSkills)
    ? result.missingSkills
    : [];

  const calculatedPercentage = requiredSkills.length
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0;

  return {
    requiredSkills,
    matchedSkills,
    missingSkills,
    skillMatchPercentage: Math.min(100, calculatedPercentage),
    summary: result.summary || "",
    recommendations: Array.isArray(result.recommendations)
      ? result.recommendations
      : [],
    learningRoadmap: Array.isArray(result.learningRoadmap)
      ? result.learningRoadmap
      : [],
  };
};

export default analyzeSkillGap;
