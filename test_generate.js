require("dotenv").config({ path: ".env.local" });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const generateLayoutsJson = async (outlineArray) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `### Guidelines
  You are a highly creative AI that generates JSON-based layouts for presentations. I will provide you with a pattern and a format to follow, and for each outline, you must generate unique layouts and contents and give me the output in the JSON format expected. ...`;

  try {
    console.log("🟢 Generating layouts...");
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt + JSON.stringify(outlineArray) }] }],
      generationConfig: {
        maxOutputTokens: 8192,
        temperature: 0.7,
      },
    });

    const response = await result.response;
    const responseContent = response.text();
    console.log("🟢 Output received:", responseContent.slice(0, 200) + "...");
    return;
  } catch (error) {
    console.error("🔴 ERROR:", error);
  }
};

generateLayoutsJson(["Intro", "Body"]);
