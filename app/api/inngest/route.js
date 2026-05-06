import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client"

//debug lines 
//console.log("ENV CHECK:", process.env.INNGEST_DEV);

import { generateIndustryInsights } from "@/lib/inngest/functions";

export const { GET, POST, PUT } = serve({
    client: inngest,
    functions: [generateIndustryInsights],
});