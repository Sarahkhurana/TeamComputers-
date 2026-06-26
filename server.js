require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "qwen/qwen3-next-80b-a3b-instruct:free";

app.use(cors());
app.use(express.json());
// Serve the static frontend files
app.use(express.static(path.join(__dirname)));

async function generateAIEvaluation(answers, score, riskBadge) {
    if (!answers || answers.length === 0) return null;

    

    const answerLines = answers.map(a => `Q: ${a.question}\nA: ${a.answer}`).join("\n\n");

    const prompt = `
You are an OT/ICS cybersecurity consultant.

The organization scored ${score}/100 with a risk rating of "${riskBadge}".

Assessment responses:

${answerLines}

Analyze ONLY the answers provided.

Identify:
1. Their strongest security controls.
2. Their weakest security controls.
3. The operational risks created by those weaknesses.
4. 3 priority recommendations.

Do not mention any issue unless it is supported by the answers.

Return only HTML using <p>, <ul>, <li>, and <strong>.
`;

    try {
        let response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: OPENROUTER_MODEL,
                messages: [{ role: "user", content: prompt }]
            })
        });

        if (!response.ok) {
            console.log("Model fallback triggered for OpenRouter AI.");
            response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "qwen/qwen-2.5-72b-instruct:free", // solid fallback
                    messages: [{ role: "user", content: prompt }]
                })
            });
        }

        const data = await response.json();
        return data.choices && data.choices[0] ? data.choices[0].message.content.replace(/```html|```/g, '').trim() : null;
    } catch (e) {
        console.error("OpenRouter Fetch Error:", e);
        return null;
    }
}

// API endpoint to save lead from the questionnaire
app.post('/api/leads', async (req, res) => {
    try {
        const { fullName, companyName, workEmail, score, riskBadge, answers } = req.body;

        // Generate AI Evaluation Context dynamically
        const aiEvaluationHTML = await generateAIEvaluation(answers, score, riskBadge);

        // Save to MongoDB using Prisma
        const lead = await prisma.lead.create({
            data: {
                fullName,
                companyName,
                workEmail,
                score,
                riskBadge
            }
        });

        res.status(201).json({ success: true, lead, aiEvaluation: aiEvaluationHTML });
    } catch (error) {
        console.error("Error saving lead:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`To use the database, ensure you provide a valid DATABASE_URL in the .env file.`);
    console.log(`Run 'npm install' and 'npx prisma generate' before starting.`);
});
