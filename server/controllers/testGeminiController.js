const ai = require("../services/geminiService");

const testGemini = async (req, res) => {
    try {

        const response =
            await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: "Namaste, apna naam batao.",
            });

        res.status(200).json({
            message: response.text,
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: error.message,
        });
    }
};

module.exports = { testGemini };