import OpenAI from "openai";
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPEN_AI_KEY!,
});

export default async function moderationVerification(text: string) {
  try {
    const response = await openai.moderations.create({
      model: "text-moderation-latest",
      input: text,
    });

    const result = response.results[0];

    return {
      flagged: result.flagged,
      categories: result.categories,
      category_scores: result.category_scores
    };
  } catch (error) {
    console.error("Erreur de modération :", error);
    throw new Error("Échec de la vérification de modération.");
  }
}