
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, BudgetInsight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialInsights = async (transactions: Transaction[]): Promise<BudgetInsight> => {
  const transactionSummary = transactions.map(t => 
    `${t.date}: ${t.type === 'income' ? '+' : '-'}$${t.amount} (${t.category} - ${t.description})`
  ).join('\n');

  const prompt = `
    Analyze the following list of financial transactions and provide expert budget insights. 
    Identify spending habits, potential savings areas, and offer 3 clear recommendations for better financial health.
    Format your response in JSON.

    Transactions:
    ${transactionSummary}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: 'A brief executive summary of the finances.' },
            insights: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: 'Key observations about spending patterns.'
            },
            recommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: 'Actionable steps for improvement.'
            }
          },
          required: ['summary', 'insights', 'recommendations']
        }
      }
    });

    const data = JSON.parse(response.text);
    return data as BudgetInsight;
  } catch (error) {
    console.error("Error fetching insights:", error);
    return {
      summary: "We couldn't generate personalized insights right now.",
      insights: ["Maintain a balanced spending-to-income ratio.", "Monitor recurring subscriptions."],
      recommendations: ["Categorize your transactions for better tracking.", "Aim to save 20% of your income."]
    };
  }
};
