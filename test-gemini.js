const fs = require('fs');
const envFile = fs.readFileSync('.env.local', 'utf8');
const key = envFile.match(/GEMINI_API_KEY=(.*)/)[1].trim();

const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(key);
async function run() {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  try {
    const result = await model.generateContent("hello");
    console.log("Success:", result.response.text());
  } catch (error) {
    console.error("Error:", error.status, error.message);
  }
}
run();
