
import Groq from "groq-sdk";

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("Groq API key is missing");
  }

  return new Groq({ apiKey });
};

const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

const extractJSON = (content) => {
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned);
};

// Generate interview questions
export const generateInterviewQuestions = async ({
  role,
  interviewType,
  difficulty,
  totalQuestions
}) => {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `You are an experienced technical and HR interviewer.
Generate relevant interview questions.
Return ONLY valid JSON in this format:
{
  "questions": [
    { "question": "Interview question" }
  ]
}
Rules:
- Generate exactly the requested number of questions.
- Questions must match the job role, interview type, and difficulty.
- Avoid duplicate questions.
- Return no Markdown or extra text.`
      },
      {
        role: "user",
        content: `Job Role: ${role}
Interview Type: ${interviewType}
Difficulty: ${difficulty}
Number of Questions: ${totalQuestions}`
      }
    ],
    temperature: 0.7,
    max_tokens: 2000
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty response");
  }

  const result = extractJSON(content);

  if (
    !Array.isArray(result.questions) ||
    result.questions.length !== totalQuestions ||
    result.questions.some(
      (item) => typeof item.question !== "string" || !item.question.trim()
    )
  ) {
    throw new Error("Invalid interview questions returned by AI");
  }

  return result.questions.map((item) => ({
    question: item.question.trim()
  }));
};

// Evaluate an interview answer
export const evaluateInterviewAnswer = async ({
  role,
  interviewType,
  difficulty,
  question,
  answer
}) => {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `You are an experienced interviewer and answer evaluator.
Evaluate the candidate's answer fairly and constructively.
Return ONLY valid JSON in this exact format:
{
  "score": 0,
  "feedback": "Detailed feedback",
  "strengths": ["Strength 1"],
  "improvements": ["Improvement 1"],
  "suggestedAnswer": "A strong example answer"
}
Rules:
- Score must be between 0 and 10.
- Evaluate correctness, clarity, relevance, and completeness.
- Do not reward incorrect or irrelevant information.
- Be constructive and specific.
- Do not invent facts about the candidate.
- Return valid JSON without Markdown fences.`
      },
      {
        role: "user",
        content: `Job Role: ${role}
Interview Type: ${interviewType}
Difficulty: ${difficulty}

Question: ${question}

Candidate's Answer: ${answer}`
      }
    ],
    temperature: 0.3,
    max_tokens: 1500
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty evaluation");
  }

  const result = extractJSON(content);

  if (
    typeof result.score !== "number" ||
    result.score < 0 ||
    result.score > 10 ||
    !Array.isArray(result.strengths) ||
    !Array.isArray(result.improvements) ||
    typeof result.feedback !== "string" ||
    typeof result.suggestedAnswer !== "string"
  ) {
    throw new Error("Invalid answer evaluation returned by AI");
  }

  return result;
};
