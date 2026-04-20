const { GoogleGenerativeAI } = require('@google/generative-ai');

const getModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set in .env');
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

const generate = async (prompt) => {
  const model  = getModel();
  const result = await model.generateContent(prompt);
  return result.response.text();
};

exports.askQuestion = async (message) => {
  const prompt = `You are a friendly, knowledgeable study assistant helping students understand academic topics.

User question: "${message}"

Provide a clear, well-structured explanation suitable for a student. Use:
- Simple language first, then technical depth
- Examples where helpful  
- Bullet points or numbered lists for clarity
- Code blocks for programming topics
Keep the response concise but complete.`;
  return generate(prompt);
};

exports.generateQuiz = async (topic) => {
  const prompt = `Create a quiz about: "${topic}"

Generate exactly 5 multiple choice questions. Format each question as:

**Q1.** [Question text]
A) Option 1
B) Option 2
C) Option 3
D) Option 4
✅ **Answer:** [Correct option letter] - [Brief explanation]

---

Make questions progressively harder (easy → medium → challenging). Cover different aspects of the topic.`;
  return generate(prompt);
};

exports.summarizeNotes = async (notes) => {
  const prompt = `Summarize the following study notes into a concise, well-organized summary:

"${notes}"

Structure your summary with:
## 📌 Key Concepts
## 🔑 Main Points  
## 💡 Important Formulas/Facts (if any)
## 📝 Quick Revision Points

Keep it student-friendly and memorable.`;
  return generate(prompt);
};

exports.generateStudyPlan = async (goal) => {
  const prompt = `Create a detailed, actionable study plan for: "${goal}"

Include:
## 🎯 Goal Overview
## 📅 Week-by-Week Breakdown
For each week list: topics, daily time allocation, resources
## ✅ Daily Routine Template
## 📚 Recommended Resources
## 💪 Tips for Success

Make it realistic, motivating, and specific with time estimates per topic.`;
  return generate(prompt);
};
