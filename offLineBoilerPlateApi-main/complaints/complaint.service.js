const db = require('_helpers/db');
const config = require('config.json');
const Gemini_Key = process.env.GEMINI_KEY;

module.exports = {
    submit,
    getAll
};

async function classifyMessage(messageText) {
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${Gemini_Key}`;

    const prompt = `
Classify this message into ONLY ONE category:

Complaint
Suggestion
Feedback
Other

Return ONLY the category name.

Message:
${messageText}
`;

    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    parts: [{ text: prompt }]
                }
            ]
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || "Failed to connect to Gemini");
    }

    let category = data.candidates[0].content.parts[0].text.trim();
    category = category.replace(/[^a-zA-Z]/g, '');

    return category;
}

async function submit(userId, messageText) {
    const category = await classifyMessage(messageText);

    // save message
    const message = await db.Message.create({
        userId,
        messageText
    });

    // save category
    await db.MessageCategory.create({
        messageId: message.id,
        aiCategory: category
    });

    // If it's a suggestion, check if it already exists in suggestions table
    if (category === 'Suggestion') {
        try {
            // Check if this exact message already exists in suggestions (within last hour)
            const existingSuggestion = await db.Suggestion.findOne({
                where: {
                    userId,
                    messageText: messageText,
                    created: {
                        [db.Sequelize.Op.gte]: new Date(Date.now() - 60 * 60 * 1000) // Last hour
                    }
                }
            });

            if (!existingSuggestion) {
                await db.Suggestion.create({
                    userId,
                    messageText,
                    created: message.created,
                    aiReply: null
                });
                console.log(`✅ New suggestion record created for message ID: ${message.id}`);
            } else {
                console.log(`⚠️ Suggestion already exists (ID: ${existingSuggestion.id}), skipping duplicate`);
            }
        } catch (error) {
            console.error('❌ Error handling suggestion record:', error);
        }
    }

    return {
        id: message.id,
        userId,
        messageText,
        aiCategory: category,
        created: message.created
    };
}

async function getAll() {
    const messages = await db.Message.findAll({
        include: [
            {
                model: db.MessageCategory,
                as: 'category'
            },
            {
                model: db.Account
            }
        ],
        order: [['created', 'DESC']]
    });

    return messages.map(m => ({
        id: m.id,
        userId: m.userId,
        messageText: m.messageText,
        aiCategory: m.category?.aiCategory,
        created: m.created,
        user: m.Account
    }));
}