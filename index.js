import Groq from "groq-sdk";
import pkg from '@slack/bolt';
const { App } = pkg;

import dotenv from "dotenv";

dotenv.config();

const MY_USER_ID = "U090JSZNTT7";

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.APP_TOKEN,
  socketModeOptions: {
    pingInterval: 10000,
    pongTimeout: 10000
  }
});

const groq = new Groq({ apiKey: process.env.OPENAI_API_KEY });

export async function getGroqChatCompletion() {
  return groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: "Explain the importance of fast language models in 3 sentences.",
      },
    ],
    model: "openai/gpt-oss-20b",
  });
}

const groqClient = new Groq({
  apiKey: process.env.OPENAI_API_KEY
});

async function sendDM() {
  try {
    const response = await getGroqChatCompletion();

    if (!response) {
      console.warn("No text returned from Groq, skipping DM.");
      return;
    }

    await app.client.chat.postMessage({
      channel: MY_USER_ID,
      text: response.choices[0]?.message?.content
    });

    console.log("Message sent:", response);
  } catch (error) {
    console.error("Error sending DM:", error);
  }
}

setInterval(sendDM, 1000);

// Start the bot
(async () => {
  await app.start();
  console.log("Bolt app running in Socket Mode!");
})();
