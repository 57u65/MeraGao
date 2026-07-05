const CropDiagnosis = require("../models/cropDiagnosis");
const fs = require("fs");
const ai = require("../services/geminiService");

const diagnoseCrop = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: "Please upload an image for crop diagnosis.",
        });
    }

    const imagePath = req.file.path.replace(/\\/g, "/");

    try {
        // Read image and convert to Base64
        const imageBuffer = fs.readFileSync(req.file.path);
        const base64Image = imageBuffer.toString("base64");
        const mimeType = req.file.mimetype;

        const prompt = `Analyze this image of a diseased crop and identify the crop name, the identified disease, and suggest recommended medicine, fertilizer, and advice.
You must respond ONLY with a valid JSON object in the following format:
{
  "cropName": "Simple Hindi name of the crop with English in brackets, e.g., टमाटर (Tomato)",
  "disease": "Simple Hindi name of the disease with English in brackets, e.g., पत्ती मरोड़ रोग (Leaf Curl Virus)",
  "medicine": "Recommended chemical/organic medicine in Hindi/English, e.g., Imidacloprid (इमिडाक्लोप्रिड)",
  "fertilizer": "Recommended fertilizer in Hindi/English, e.g., NPK 19:19:19",
  "advice": "Detailed steps in extremely simple, easy-to-understand rural Hindi (सरल ग्रामीण हिंदी) using this exact structure:\n\n🌾 यह कौन सा रोग है और इसके लक्षण क्या हैं:\n[Provide a simple explanation of the disease and visible symptoms]\n\n🔍 यह रोग किस वजह से हुआ (कारण):\n[Explain the simple causes of the disease, like high moisture, pest insects, soil issues, or fungus]\n\n💊 इसका इलाज और बचाव के उपाय:\n[Provide step-by-step instructions on natural remedies, medicine dosage, spraying instructions, and care]"
}

Do not include any markdown formatting (like \`\`\`json) or extra text. Output only the pure JSON string.`;

        // Request Gemini API
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                prompt,
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: mimeType,
                    },
                },
            ],
            config: {
                responseMimeType: "application/json",
            },
        });

        let cropName = "Unknown Crop";
        let disease = "Unknown Disease";
        let medicine = "N/A";
        let fertilizer = "N/A";
        let advice = "Please consult a local agricultural officer.";

        try {
            const responseText = response.text.trim();
            const cleanJsonText = responseText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
            const parsed = JSON.parse(cleanJsonText);
            
            cropName = parsed.cropName || cropName;
            disease = parsed.disease || disease;
            medicine = parsed.medicine || medicine;
            fertilizer = parsed.fertilizer || fertilizer;
            advice = parsed.advice || advice;
        } catch (parseError) {
            console.error("Failed to parse Gemini response as JSON:", parseError.message);
            advice = response.text || advice;
        }

        const diagnosis = await CropDiagnosis.create({
            userId: req.user._id,
            image: imagePath,
            cropName,
            disease,
            medicine,
            fertilizer,
            advice,
            status: "Completed",
        });

        return res.status(201).json(diagnosis);

    } catch (error) {
        console.error("Gemini diagnosis failed. Falling back to manual review:", error.message);
        
        // Save as Pending if Gemini fails (e.g. invalid API key or rate limit)
        try {
            const diagnosis = await CropDiagnosis.create({
                userId: req.user._id,
                image: imagePath,
                cropName: "Analysis Pending",
                disease: "Analysis Pending",
                medicine: "Manual review pending",
                fertilizer: "Manual review pending",
                advice: "AI analysis was unavailable. Our agricultural officer will review your crop image soon.",
                status: "Pending",
            });

            return res.status(201).json(diagnosis);
        } catch (dbError) {
            return res.status(500).json({
                message: dbError.message,
            });
        }
    }
};

const getMyDiagnoses = async (req, res) => {
    try {
        const diagnoses =
            await CropDiagnosis.find({
                userId: req.user._id,
            }).sort({
                createdAt: -1,
            });

        res.status(200).json(diagnoses);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateCropDiagnosis = async (req, res) => {
    try {
        const {
            cropName,
            disease,
            medicine,
            fertilizer,
            advice,
            status,
        } = req.body;

        const diagnosis = await CropDiagnosis.findById(req.params.id);

        if (!diagnosis) {
            return res.status(404).json({
                message: "Crop diagnosis not found",
            });
        }

        if (cropName !== undefined) diagnosis.cropName = cropName;
        if (disease !== undefined) diagnosis.disease = disease;
        if (medicine !== undefined) diagnosis.medicine = medicine;
        if (fertilizer !== undefined) diagnosis.fertilizer = fertilizer;
        if (advice !== undefined) diagnosis.advice = advice;
        if (status !== undefined) diagnosis.status = status;

        const updatedDiagnosis = await diagnosis.save();

        res.status(200).json(updatedDiagnosis);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getAllDiagnoses = async (req, res) => {
    try {
        const User = require("../models/user");
        let query = {};

        if (req.user && req.user.role === "admin") {
            const village = req.user.village;
            const usersInVillage = await User.find({ village }).select('_id');
            const userIds = usersInVillage.map(u => u._id);
            query = { userId: { $in: userIds } };
        }

        const diagnoses = await CropDiagnosis.find(query)
            .populate("userId", "name mobile village")
            .sort({
                createdAt: -1,
            });

        res.status(200).json(diagnoses);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    diagnoseCrop,
    getMyDiagnoses,
    updateCropDiagnosis,
    getAllDiagnoses,
};