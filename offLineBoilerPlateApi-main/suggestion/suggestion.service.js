// suggestion/suggestion.service.js
const fetch = require('node-fetch');
const db = require('_helpers/db');
const Gemini_Key = process.env.GEMINI_KEY;

module.exports = {
    submit,
    getAll,
    generateReply,
    saveReply // New function
};

async function submit(userId, messageText) {
    const suggestion = await db.Suggestion.create({
        userId,
        messageText
    });

    return suggestion;
}

async function getAll() {
    const suggestions = await db.Suggestion.findAll({
        order: [['created', 'DESC']]
    });

    return suggestions.map(s => ({
        id: s.id,
        userId: s.userId,
        messageText: s.messageText,
        aiReply: s.aiReply || null,
        created: s.created,
        aiCategory: 'Suggestion',
        type: 'suggestion' 
    }));
}

async function generateReply(id) {
    const suggestion = await db.Suggestion.findByPk(id);
    if (!suggestion) throw 'Suggestion not found';

    if (!Gemini_Key) throw 'Gemini API key missing';

    const API_URL =
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${Gemini_Key}`;

    const prompt = `
You are a professional customer support AI.

Reply politely and professionally to this suggestion:

"${suggestion.messageText}"

Keep the response concise and helpful (max 3 sentences).
`;

    const fetch = require('node-fetch');

    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.log("Gemini error:", errorText);
        throw "AI failed";
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates.length) {
        console.log("Invalid Gemini response:", data);
        throw "AI failed to generate response";
    }

    const reply = data.candidates[0].content.parts[0].text;

    suggestion.aiReply = reply;
    await suggestion.save();

    return { reply };
}

// New function to save reply
async function saveReply(id, reply) {
    const suggestion = await db.Suggestion.findByPk(id);
    if (!suggestion) throw 'Suggestion not found';
    
    suggestion.aiReply = reply;
    await suggestion.save();
    
    return { success: true };   
}