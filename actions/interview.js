"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// fallback models
const MODELS = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-pro",
];

async function generateWithFallback(prompt) {
    for (const modelName of MODELS) {
        try {
            console.log(`Trying model: ${modelName}`);

            const model = genAI.getGenerativeModel({
                model: modelName,
            });

            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            console.error(`Model ${modelName} failed:`, error.message);
        }
    }

    throw new Error("All Gemini models failed");
}

export async function generateQuiz() {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: { clerkUserId: userId },
        select: {
            industry: true,
            skills: true,
        },
    });

    if (!user) throw new Error("User not found");

    const prompt = `
Generate 10 technical interview questions for a ${user.industry
        } professional${user.skills?.length
            ? ` with expertise in ${user.skills.join(", ")}`
            : ""
        }.

Each question should be multiple choice with 4 options.

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
`;

    try {
        const text = await generateWithFallback(prompt);

        const cleanedText = text
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const quiz = JSON.parse(cleanedText);
        return quiz.questions;
    } catch (error) {
        console.error("Error generating quiz:", error);

        // fallback static quiz
        return [
            {
                question: "What is a REST API?",
                options: [
                    "Database type",
                    "Web service architecture",
                    "Programming language",
                    "Testing framework",
                ],
                correctAnswer: "Web service architecture",
                explanation:
                    "REST is an architectural style used for web APIs.",
            },
            {
                question: "What does SQL stand for?",
                options: [
                    "Structured Query Language",
                    "Simple Query Logic",
                    "System Query Language",
                    "Sequential Query Logic",
                ],
                correctAnswer: "Structured Query Language",
                explanation:
                    "SQL is used to manage and query relational databases.",
            },
        ];
    }
}

export async function saveQuizResult(questions, answers, score) {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    const questionResults = questions.map((q, index) => ({
        question: q.question,
        answer: q.correctAnswer,
        userAnswer: answers[index],
        isCorrect: q.correctAnswer === answers[index],
        explanation: q.explanation,
    }));

    const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

    let improvementTip = null;

    if (wrongAnswers.length > 0) {
        const wrongQuestionsText = wrongAnswers
            .map(
                (q) =>
                    `Question: ${q.question}
Correct Answer: ${q.answer}
User Answer: ${q.userAnswer}`
            )
            .join("\n\n");

        const improvementPrompt = `
The user got these ${user.industry} interview questions wrong:

${wrongQuestionsText}

Give one short improvement suggestion in under 2 sentences.
`;

        try {
            improvementTip = await generateWithFallback(improvementPrompt);
        } catch (error) {
            console.error("Improvement tip generation failed:", error);
        }
    }

    try {
        return await db.assessment.create({
            data: {
                userId: user.id,
                quizScore: score,
                questions: questionResults,
                category: "Technical",
                improvementTip,
            },
        });
    } catch (error) {
        console.error("Error saving quiz result:", error);
        throw new Error("Failed to save quiz result");
    }
}

export async function getAssessments() {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    try {
        return await db.assessment.findMany({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: "asc",
            },
        });
    } catch (error) {
        console.error("Error fetching assessments:", error);
        throw new Error("Failed to fetch assessments");
    }
}