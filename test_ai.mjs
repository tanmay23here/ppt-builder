import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyBRBslLCiEjtqYrDpI0TCQzbEa0LXHjjUw");
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function run() {
  const prompt = `### Guidelines
  You are a highly creative AI that generates JSON-based layouts for presentations. I will provide you with a pattern and a format to follow, and for each outline, you must generate unique layouts and contents and give me the output in the JSON format expected. ...
  Output the layouts in JSON format. Ensure there are no duplicate layouts across the array.`;

  const outlineArray = ["Test Introduction", "Test Body"];

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt + JSON.stringify(outlineArray) }] }],
      generationConfig: {
        maxOutputTokens: 200,
        temperature: 0.7,
      },
    });

    const response = await result.response;
    const responseContent = response.text();
    console.log("Raw output:");
    console.log(responseContent);
  } catch (err) {
    console.error("AI Error:", err.message);
  }
}

run();
