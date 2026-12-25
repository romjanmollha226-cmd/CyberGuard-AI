const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("CyberGuard AI Gemini Server is Live!");
});

app.post("/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return res.status(500).json({
        error: "Gemini service error"
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    res.json({
      reply: reply || "উত্তর পাওয়া যায়নি।"
    });

  } catch (error) {
    console.error("AI error:", error.message);
    res.status(500).json({
      error: "AI service is temporarily unavailable"
    });
  }
});

app.listen(process.env.PORT || 3000);
