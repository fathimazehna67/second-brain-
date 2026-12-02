
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// SECOND BRAIN homepage
app.get("/", (req, res) => {
  res.json({
    status: "online",
    app: "SECOND BRAIN",
    message: "Your AI backend is running!"
  });
});

// AI Assistant
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    if (message.length > 8000) {
      return res.status(400).json({
        error: "Message is too long."
      });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI API key is not configured."
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `You are SECOND BRAIN, an intelligent personal AI assistant.

Help users with:
- Studying and learning
- Notes and organisation
- Tasks and productivity
- Planning and schedules
- Creative ideas and brainstorming
- Writing and explanations
- Everyday questions

Give accurate, clear, friendly and useful answers.
Organise longer answers with headings and lists.`
            },
            {
              role: "user",
              content: message.trim()
            }
          ],
          temperature: 0.7,
          max_tokens: 1200
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("AI provider error:", data);
      return res.status(502).json({
        error: "The AI service could not complete your request."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "The AI returned an empty response."
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error("Server error:", error);

    res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SECOND BRAIN running on port ${PORT}`);
});
        
