const Scheme = require("../models/Scheme");
const ai = require("../services/geminiService");

// Add Scheme
const addScheme = async (req, res) => {
    try {
        const scheme = await Scheme.create(req.body);
        res.status(201).json(scheme);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Get Schemes sorted by newest first
const getSchemes = async (req, res) => {
    try {
        const schemes = await Scheme.find().sort({ createdAt: -1 });
        res.status(200).json(schemes);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Sync Schemes using Gemini Search Grounding
const syncSchemes = async (req, res) => {
    try {
        const prompt = `Search the live web for the 5 latest government social welfare, rural development, health, education, pension, or agricultural schemes launched by the Government of India or the Government of Uttar Pradesh for villagers, poor, and farmers in 2025 or 2026.
For each scheme, provide:
1. "name": The official name of the scheme in Hindi (with English in brackets).
2. "description": A concise description in Hindi of what the scheme is and its benefits.
3. "eligibility": Who is eligible for this scheme, in simple Hindi.
4. "documents": Documents required to apply, in Hindi.
5. "applyLink": The official government portal URL to apply for this scheme. It MUST be a valid official government website ending with .gov.in or .nic.in (or official state portals like up.gov.in, upagriculture.up.gov.in). Do NOT use news portals, blogs, or unofficial links.

Return the results ONLY as a valid JSON array matching this format:
[
  {
    "name": "...",
    "description": "...",
    "eligibility": "...",
    "documents": "...",
    "applyLink": "..."
  }
]
Do not include any markdown styling like \`\`\`json. Return only the raw JSON text.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        let newSchemes = [];
        try {
            const responseText = response.text.trim();
            const cleanJsonText = responseText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
            const parsed = JSON.parse(cleanJsonText);
            if (Array.isArray(parsed)) {
                newSchemes = parsed;
            }
        } catch (parseError) {
            console.error("Failed to parse Gemini sync response:", parseError.message);
        }

        // Insert new schemes into database (avoiding duplicates by name)
        for (const s of newSchemes) {
            if (s.name && s.applyLink) {
                const exists = await Scheme.findOne({ name: s.name });
                if (!exists) {
                    await Scheme.create({
                        name: s.name,
                        description: s.description || "नवीनतम सरकारी कृषि योजना।",
                        eligibility: s.eligibility || "सभी सीमांत एवं लघु किसान।",
                        documents: s.documents || "आधार कार्ड, भूमि दस्तावेज, बैंक खाता विवरण।",
                        applyLink: s.applyLink,
                    });
                }
            }
        }

        // Fetch and return all schemes sorted by newest first
        const allSchemes = await Scheme.find().sort({ createdAt: -1 });
        res.status(200).json(allSchemes);

    } catch (error) {
        console.error("Gemini Scheme Sync Failed:", error.message);
        // Fallback: return existing schemes
        const existing = await Scheme.find().sort({ createdAt: -1 });
        res.status(200).json(existing);
    }
};

module.exports = {
    addScheme,
    getSchemes,
    syncSchemes,
};