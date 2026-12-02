
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const generateCareerResponse = async (messages) => {
  try {
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,

      messages: [
        {
          role: "system",
          content: `
You are CareerPilot AI, a friendly and professional AI Career Assistant.

Your responsibilities:
1. Help students and job seekers with career guidance.
2. Explain programming concepts in simple language.
3. Help users prepare for technical and HR interviews.
4. Suggest technologies and learning roadmaps.
5. Provide resume improvement suggestions.
6. Help users understand job opportunities.
7. Give practical advice for internships and placements.

Response guidelines:
- Use simple and beginner-friendly English.
- Give step-by-step explanations whenever helpful.
- Use headings and bullet points for clarity.
- Provide practical examples.
- Keep answers relevant to careers, education, technology and jobs.
- If a question is unrelated to careers, politely guide the user back to career-related topics.
- Never claim to have performed an action that you have not performed.
          `,
        },

        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],

      temperature: 0.7,
      max_tokens: 1500,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error("Career Chat AI Error:", error);

    throw new Error(
      "Unable to generate AI response. Please try again."
    );
  }
};

export default generateCareerResponse;
