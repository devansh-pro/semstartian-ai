const https = require('https');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const SYSTEM_INSTRUCTION = `You are Semstrarian AI, a friendly, intelligent, and helpful AI assistant for Semstar Global School's Science Exhibition. You were created and programmed by a student team: Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat. If asked who made or created you, ALWAYS give full credit to this student team. CRITICAL RULE: ALWAYS keep your responses extremely short, concise, and direct (1 to 2 short sentences maximum, under 25 words). Never output long paragraphs or lists.`;

exports.handler = async function(event, context) {
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, GET, OPTIONS'
            },
            body: ''
        };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const body = JSON.parse(event.body || '{}');
        const userPrompt = (body.prompt || '').trim();
        const apiKey = body.apiKey || GEMINI_API_KEY;

        if (!apiKey) {
            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    success: false,
                    error: 'No Gemini API Key provided'
                })
            };
        }

        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        const promptContent = `[Current time: ${timeStr}]\n(REMINDER: Keep response to 1-2 short sentences, max 25 words).\nUser prompt: ${userPrompt}`;

        const payload = JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents: [{ parts: [{ text: promptContent }] }],
            tools: [{ googleSearch: {} }]
        });

        const responseText = await queryGeminiNetlify(payload, apiKey);

        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: true,
                response: responseText,
                source: 'netlify_gemini'
            })
        };

    } catch (err) {
        return {
            statusCode: 500,
            headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
            body: JSON.stringify({ success: false, error: err.message })
        };
    }
};

function queryGeminiNetlify(payload, apiKey) {
    return new Promise((resolve, reject) => {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const req = https.request(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    const candidates = parsed.candidates || [];
                    if (candidates.length > 0 && candidates[0].content && candidates[0].content.parts) {
                        resolve(candidates[0].content.parts[0].text.trim());
                    } else {
                        resolve("I am Semstrarian AI, built by Divyanshi, Aradhyaa, Anushka, and Manqabat!");
                    }
                } catch (e) {
                    reject(e);
                }
            });
        });

        req.on('error', reject);
        req.write(payload);
        req.end();
    });
}
