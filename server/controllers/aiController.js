const ai = require('../services/aiService');

exports.ask = async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Message is required' });
  try {
    const response = await ai.askQuestion(message);
    res.json({ response });
  } catch (err) {
    console.error('AI ask error:', err.message);
    res.status(503).json({ message: err.message.includes('API_KEY') ? 'Add GEMINI_API_KEY to server/.env' : 'AI service error: ' + err.message });
  }
};

exports.quiz = async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Topic is required' });
  try {
    const response = await ai.generateQuiz(message);
    res.json({ response });
  } catch (err) {
    console.error('AI quiz error:', err.message);
    res.status(503).json({ message: 'AI service error: ' + err.message });
  }
};

exports.summarize = async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Notes content is required' });
  try {
    const response = await ai.summarizeNotes(message);
    res.json({ response });
  } catch (err) {
    console.error('AI summarize error:', err.message);
    res.status(503).json({ message: 'AI service error: ' + err.message });
  }
};

exports.studyPlan = async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) return res.status(400).json({ message: 'Goal description is required' });
  try {
    const response = await ai.generateStudyPlan(message);
    res.json({ response });
  } catch (err) {
    console.error('AI plan error:', err.message);
    res.status(503).json({ message: 'AI service error: ' + err.message });
  }
};
