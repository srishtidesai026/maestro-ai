// import "server-only";
// import { currentUser } from "@clerk/nextjs/server";
// import { db } from "@/lib/prisma"; // adjust if needed

// export const checkUser = async () => {
//     const user = await currentUser();

//     if (!user) return null;

//     // check if user already exists
//     const existingUser = await db.user.findUnique({
//         where: {
//             clerkUserId: user.id,
//         },
//     });

//     // if not → create
//     if (!existingUser) {
//         await db.user.create({
//             data: {
//                 clerkUserId: user.id,
//                 email: user.emailAddresses[0]?.emailAddress,
//                 name: user.firstName,
//                 imageUrl: user.imageUrl,
//             },
//         });
//     }

//     return user;
// };

import { db } from "./prisma";
import { currentUser } from "@clerk/nextjs/server";
console.log("🌍 DATABASE_URL:", process.env.DATABASE_URL);

export async function checkUser() {
    console.log("🚀 checkUser() called");

    const user = await currentUser();

    if (!user) {
        console.log("❌ No user found (not logged in)");
        return null;
    }

    console.log("👤 Clerk user ID:", user.id);
    console.log("📧 Email:", user.emailAddresses?.[0]?.emailAddress);

    try {
        const loggedInUser = await db.user.findUnique({
            where: {
                clerkUserId: user.id,
            },
        });

        console.log("🔍 DB lookup result:", loggedInUser);

        if (loggedInUser) {
            console.log("✅ User already exists in DB");
            return loggedInUser;
        }

        const name = `${user.firstName || ""} ${user.lastName || ""}`;
        console.log("🆕 Creating new user with name:", name);

        const newUser = await db.user.create({
            data: {
                clerkUserId: user.id,
                name,
                imageUrl: user.imageUrl,
                email: user.emailAddresses?.[0]?.emailAddress,
            },
        });

        console.log("🎉 New user created:", newUser);

        return newUser;

    } catch (error) {
        console.log("❌ ERROR in checkUser():", error);
        return null;
    }
}