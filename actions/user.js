"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "./dashboard";

export async function updateUser(data) {
    const { userId } = await auth();

    if (!userId) {
        throw new Error("Unauthorized");
    }

    const user = await db.user.findUnique({
        where: {
            clerkUserId: userId,
        },
    });

    if (!user) {
        throw new Error("User not found");
    }

    try {
        // Check if industry insight already exists
        let industryInsight = await db.industryInsight.findUnique({
            where: {
                industry: data.industry,
            },
        });

        // Generate + store insights only if missing
        if (!industryInsight) {
            const insights = await generateAIInsights(data.industry);

            industryInsight = await db.industryInsight.upsert({
                where: {
                    industry: data.industry,
                },
                update: {},
                create: {
                    industry: data.industry,
                    ...insights,
                    nextUpdate: new Date(
                        Date.now() + 7 * 24 * 60 * 60 * 1000
                    ),
                },
            });
        }

        // Update user onboarding details
        const updatedUser = await db.user.update({
            where: {
                id: user.id,
            },
            data: {
                industry: data.industry,
                experience: data.experience,
                bio: data.bio,
                skills: data.skills,
            },
        });

        revalidatePath("/");
        revalidatePath("/dashboard");

        return updatedUser;
    } catch (error) {
        console.error("FULL ERROR:", error);
        throw error;
    }
}

export async function getUserOnboardingStatus() {
    const { userId } = await auth();

    if (!userId) {
        throw new Error("Unauthorized");
    }

    try {
        const user = await db.user.findUnique({
            where: {
                clerkUserId: userId,
            },
            select: {
                industry: true,
            },
        });

        if (!user) {
            throw new Error("User not found");
        }

        return {
            isOnboarded: !!user.industry,
        };
    } catch (error) {
        console.error("Error checking onboarding status:", error);
        throw new Error("Failed to check onboarding status");
    }
}