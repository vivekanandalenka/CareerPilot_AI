
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const generateJobMatchReason = async ({
  userSkills,
  job,
  matchedSkills,
  missingSkills,
  matchPercentage,
}) => {
  try {
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,

      messages: [
        {
          role: "system",
          content: `
You are an expert AI career advisor.

Analyze how suitable a candidate is for a job.
Use only the information provided.
Do not invent candidate experience or qualifications.

Return only a short, helpful explanation in plain text.
Keep it within 2-3 sentences.
`,
        },
        {
          role: "user",
          content: `
Candidate Skills:
${userSkills.join(", ")}

Job Title:
${job.title}

Company:
${job.company}

Required Skills:
${job.requiredSkills.join(", ")}

Matched Skills:
${matchedSkills.join(", ") || "None"}

Missing Skills:
${missingSkills.join(", ") || "None"}

Skill Match:
${matchPercentage}%

Explain why this job is or is not suitable for the candidate.
Also mention what skills the candidate should improve.
`,
        },
      ],

      temperature: 0.5,
      max_tokens: 200,
    });

    return (
      completion.choices[0]?.message?.content?.trim() ||
      "Review the matched and missing skills to understand your suitability for this role."
    );
  } catch (error) {
    console.error("AI job matching error:", error.message);

    return "Your skill match has been calculated. Review the matched and missing skills to understand your suitability for this role.";
  }
};
