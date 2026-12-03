
import { GoogleGenAI } from "@google/genai";

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const getAI = () => {
    if (!process.env.GEMINI_API_KEY) {
        const error = new Error("GEMINI_API_KEY is missing from the .env file");
        error.status = 503;
        throw error;
    }

    return new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });
};

const isRetryableError = (error) => {
    const status = Number(
        error.status ||
        error.statusCode ||
        error.code
    );

    const message = String(error.message || "").toLowerCase();

    return (
        [429, 500, 502, 503, 504].includes(status) ||
        message.includes("unavailable") ||
        message.includes("high demand") ||
        message.includes("resource_exhausted") ||
        message.includes("too many requests")
    );
};

const wait = (milliseconds) =>
    new Promise(resolve => setTimeout(resolve, milliseconds));

const generate = async (prompt) => {
    const ai = getAI();

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                contents: prompt
            });

            return response.text || "The AI did not return any text.";

        } catch (error) {
            const shouldRetry =
                attempt < MAX_RETRIES &&
                isRetryableError(error);

            if (!shouldRetry) {
                throw error;
            }

            const delay = RETRY_DELAY * Math.pow(2, attempt);

            console.log(
                `Gemini request failed. Retrying in ${delay / 1000} seconds... (Attempt ${attempt + 1}/${MAX_RETRIES})`
            );

            await wait(delay);
        }
    }
};

const runPrompt = async (req, res, promptBuilder) => {
    try {
        const prompt = promptBuilder(req.body || {});
        const result = await generate(prompt);

        return res.json({ result });

    } catch (error) {
        console.error("Gemini error:", error.message);

        const status = Number(
            error.status ||
            error.statusCode ||
            error.code
        );

        if (error.status === 400 || error.status === 413) {
            return res.status(error.status).json({
                message: error.message
            });
        }

        if (isRetryableError(error)) {
            return res.status(503).json({
                message: "Gemini is experiencing high demand. Please try again shortly."
            });
        }

        return res.status(status >= 400 && status < 600 ? status : 502).json({
            message: "Gemini request failed. Check your API key, model, or quota."
        });
    }
};

const getText = (body) => {
    if (typeof body.text !== "string" || !body.text.trim()) {
        throw Object.assign(new Error("text is required"), {
            status: 400
        });
    }

    if (body.text.length > 30000) {
        throw Object.assign(
            new Error("Text must be 30,000 characters or fewer"),
            { status: 413 }
        );
    }

    return body.text;
};

export const explainText = (req, res) =>
    runPrompt(req, res, body =>
        `Explain the following code or project note in clear, beginner-friendly language. Include its purpose, important parts, and a practical example where useful:\n\n${getText(body)}`
    );

export const generateDocs = (req, res) =>
    runPrompt(req, res, body =>
        `Generate clear technical documentation for the following code. Include purpose, setup or usage, inputs, outputs, and important functions. Do not invent details not supported by the code:\n\n${getText(body)}`
    );

export const generateReadme = (req, res) =>
    runPrompt(req, res, body => {
        const description = body.description;

        if (typeof description !== "string" || !description.trim()) {
            throw Object.assign(new Error("description is required"), {
                status: 400
            });
        }

        if (description.length > 30000) {
            throw Object.assign(
                new Error("Description must be 30,000 characters or fewer"),
                { status: 413 }
            );
        }

        return `Create a useful GitHub README.md in Markdown based only on this project information. Include project overview, features, technology stack, installation, environment variables as placeholders, usage, and API details only when supported. Do not invent commands or features:\n\n${description}`;
    });

export const explainNote = (req, res) =>
    runPrompt(req, res, body => {
        if (typeof body.content !== "string" || !body.content.trim()) {
            throw Object.assign(new Error("content is required"), {
                status: 400
            });
        }

        return `Explain this project note clearly for a developer:\n\n${body.content.slice(0, 30000)}`;
    });

export const improveNote = (req, res) =>
    runPrompt(req, res, body => {
        if (typeof body.content !== "string" || !body.content.trim()) {
            throw Object.assign(new Error("content is required"), {
                status: 400
            });
        }

        return `Suggest practical improvements to this Markdown note. Preserve its meaning. Return the improved Markdown first, then a short list of changes made:\n\n${body.content.slice(0, 30000)}`;
    });
