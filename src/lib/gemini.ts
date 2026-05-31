import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

// Define the structured JSON schema for Gemini's output
export const AnalysisOutputSchema = z.object({
  gaps: z.array(
    z.object({
      title: z.string().describe("Short descriptive name of the recurring customer frustration/gap (e.g., 'Affordable Student Resume Builder')"),
      description: z.string().describe("A summary of why this is a gap, detailing what is missing or frustrating for users"),
      category: z.enum([
        "AI & Automation",
        "Fintech & Billing",
        "Developer Tools",
        "Design & Creative",
        "Marketing & Sales",
        "Miscellaneous"
      ]).describe("Strictly classify this market gap under one of these five industries or Miscellaneous"),
      demandLevel: z.enum(["High", "Medium", "Low"]).describe("Assessed demand based on frequency of frustration"),
      sourceCommentIndexes: z.array(z.number()).describe("0-based indexes of the input comments that relate to this gap"),
      
      opportunities: z.array(
        z.object({
          title: z.string().describe("The startup/product name or title"),
          tagline: z.string().describe("A catchy, high-impact tagline explaining what the product does"),
          description: z.string().describe("A detailed description of the startup opportunity"),
          targetAudience: z.string().describe("Specific target audience"),
          monetization: z.string().describe("How this product will make money (e.g., 'Subscription', 'Pay-per-use', 'Freemium')"),
          mvpFeatures: z.array(z.string()).describe("A list of 3-5 core features required for the MVP"),
          pricing: z.string().describe("Suggested pricing model and tier details (e.g., '$9/month for students')"),
          launchStrategy: z.string().describe("A brief step-by-step launch and marketing strategy"),
          
          // Scores (1 to 100)
          competition: z.number().min(1).max(100).describe("Competition level (100 = extremely competitive, 1 = blue ocean)"),
          demand: z.number().min(1).max(100).describe("Demand level (100 = massive demand/frequent complaints, 1 = minor issue)"),
          uniqueness: z.number().min(1).max(100).describe("Uniqueness score (100 = completely new approach, 1 = clone of existing)"),
          profitability: z.number().min(1).max(100).describe("Profitability potential"),
          marketScore: z.number().min(1).max(100).describe("Overall calculated market score (weighted average of uniqueness, demand, profitability, and low competition)"),
        })
      ).describe("Opportunities/solutions addressing this specific gap")
    })
  )
});

export type AnalysisOutput = z.infer<typeof AnalysisOutputSchema>;

interface InputFeedback {
  content: string;
  source: string;
  url?: string | null;
  author?: string | null;
}

export async function analyzeFeedback(feedbacks: InputFeedback[]): Promise<AnalysisOutput> {
  if (feedbacks.length === 0) {
    return { gaps: [] };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY is not defined. Using Smart Fallback Ingest Engine.");
    return generateFallbackAnalysis(feedbacks);
  }

  // Initialize the Gemini client
  const ai = new GoogleGenAI({ apiKey });

  // Format the comments with their indexes so Gemini can track back which comments inspired which gap
  const formattedFeedbacks = feedbacks
    .map((f, i) => `[Comment #${i}]\nSource: ${f.source}\nAuthor: ${f.author || "Anonymous"}\nContent: ${f.content}`)
    .join("\n\n---\n\n");

  const prompt = `You are a world-class startup founder and VC analyst. 
I am providing you with a list of raw customer comments, feedback, and reviews extracted from platforms like Product Hunt and Reddit.

Your task:
1. Thoroughly read and analyze the raw user comments.
2. Group related complaints and frustrations into "Gaps" (recurring market gaps/frustrations).
3. For each Gap, identify which comment indexes (0-based) contributed to it.
4. For each Gap, generate 1 highly detailed and structured "Startup Opportunity" (SaaS/app idea) that perfectly addresses the gap.
5. Provide detailed monetization models, target audience, MVP features (as a list), pricing, and step-by-step launch strategy.
6. Provide scores from 1 to 100 for Competition, Demand, Uniqueness, Profitability, and an Overall Market Score.

Here are the raw user comments to analyze:
${formattedFeedbacks}

Analyze them carefully and return the results in the requested JSON structure.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: AnalysisOutputSchema,
        temperature: 0.2,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response text from Gemini");
    }

    const parsedData = JSON.parse(responseText);
    return parsedData as AnalysisOutput;
  } catch (error) {
    console.error("Gemini AI analysis error, triggering fallback:", error);
    return generateFallbackAnalysis(feedbacks);
  }
}

// Deterministic Smart Fallback Generator to support zero-key out-of-the-box portfolio deployments
function generateFallbackAnalysis(feedbacks: InputFeedback[]): AnalysisOutput {
  const gaps: AnalysisOutput["gaps"] = [];
  const textCombined = feedbacks.map(f => f.content.toLowerCase()).join(" ");

  // Check for Video Batch keywords
  if (textCombined.includes("video") || textCombined.includes("caption") || textCombined.includes("silence")) {
    const matchedIndexes = feedbacks
      .map((f, idx) => (f.content.toLowerCase().includes("video") || f.content.toLowerCase().includes("caption") || f.content.toLowerCase().includes("silence") ? idx : -1))
      .filter(idx => idx !== -1);

    gaps.push({
      title: "AI Video Editing & Multi-Language Captioning",
      description: "Creators find current video tools too expensive ($30/mo+), overly complex like Adobe Premiere, and severely lacking in Indian/regional language captioning models.",
      category: "AI & Automation",
      demandLevel: "High",
      sourceCommentIndexes: matchedIndexes.length > 0 ? matchedIndexes : [0, 1, 2],
      opportunities: [
        {
          title: "VocalCut",
          tagline: "The ultra-simple AI video localizer for regional content creators.",
          description: "A browser-based, drop-in layout editor designed for fast silence detection, auto-transcription for Indian dialects (Hindi, Tamil, Telugu), and localized pricing tiers under $5/mo.",
          targetAudience: "Micro-influencers, regional YouTube creators, and independent brand builders.",
          monetization: "Subscription ($4.99/mo) or pay-per-minute rendering.",
          mvpFeatures: [
            "One-click silence & dead-air trimmer",
            "Whisper-powered regional dialect speech-to-text models",
            "Interactive caption customization panel",
            "Direct MP4 high-resolution export"
          ],
          pricing: "$4.99/month basic creator plan, $14.99/month studio tier.",
          launchStrategy: "Promote in Indian creator forums and subreddits, offer zero-watermark exports for the first 3 videos, and target local micro-influencers with affiliate programs.",
          competition: 55,
          demand: 90,
          uniqueness: 78,
          profitability: 70,
          marketScore: 81
        }
      ]
    });
  }

  // Check for Design/Screenshot Batch keywords
  if (textCombined.includes("screenshot") || textCombined.includes("student") || textCombined.includes("offline")) {
    const matchedIndexes = feedbacks
      .map((f, idx) => (f.content.toLowerCase().includes("screenshot") || f.content.toLowerCase().includes("student") || f.content.toLowerCase().includes("offline") ? idx : -1))
      .filter(idx => idx !== -1);

    gaps.push({
      title: "Affordable Student Screenshot & Offline Canvas Editor",
      description: "Students find screenshot and design tools too expensive ($19/mo) and want an offline-first editor that works on flights and includes an academic tier.",
      category: "Design & Creative",
      demandLevel: "High",
      sourceCommentIndexes: matchedIndexes.length > 0 ? matchedIndexes : [0, 1, 2],
      opportunities: [
        {
          title: "SnapEdu",
          tagline: "High-fidelity canvas editing & offline screenshot notes for students.",
          description: "An ultra-affordable design and screenshot editing utility that operates completely offline using browser SQLite databases, syncing notes back when a connection is restored.",
          targetAudience: "Students, digital nomad developers, and academic researchers.",
          monetization: "One-time license ($19) or student subscription ($3/mo).",
          mvpFeatures: [
            "Offline-first layout notes and screenshot annotation tools",
            "Student email verification pipeline",
            "Rich SVG/PNG template library for assignments"
          ],
          pricing: "$3/month with .edu student email verification, or $19 one-time lifetime license.",
          launchStrategy: "Launch on Product Hunt, post in developer student forums, and partner with university design clubs.",
          competition: 45,
          demand: 85,
          uniqueness: 80,
          profitability: 60,
          marketScore: 82
        }
      ]
    });
  }

  // Check for Payment/Billing Batch keywords
  if (textCombined.includes("billing") || textCombined.includes("upi") || textCombined.includes("invoice") || textCombined.includes("razorpay")) {
    const matchedIndexes = feedbacks
      .map((f, idx) => (f.content.toLowerCase().includes("billing") || f.content.toLowerCase().includes("upi") || f.content.toLowerCase().includes("invoice") || f.content.toLowerCase().includes("razorpay") ? idx : -1))
      .filter(idx => idx !== -1);

    gaps.push({
      title: "Localized Billing & Tax Invoice Middleware",
      description: "Developers struggle to configure complex billing gateways (like Stripe or Razorpay) for regional payment protocols (like India's UPI) while complying with local tax invoicing rules.",
      category: "Fintech & Billing",
      demandLevel: "Medium",
      sourceCommentIndexes: matchedIndexes.length > 0 ? matchedIndexes : [0, 1],
      opportunities: [
        {
          title: "LocalGate",
          tagline: "Zero-config regional payment routing and automated tax invoices.",
          description: "A lightweight middleware API that drops into Stripe, handles UPI flow seamlessly on Windows/mobile platforms, and instantly generates tax-compliant PDF invoices.",
          targetAudience: "Indie hackers, global SaaS selling to India, and regional freelancers.",
          monetization: "Freemium (free up to $1k processing/mo, then 0.5% transaction cut).",
          mvpFeatures: [
            "Unified UPI/Stripe checkout session redirector",
            "Auto-generated local GST-compliant PDF invoice sender",
            "Single webhook listener for all checkout callbacks"
          ],
          pricing: "Free for under $1,000 processed/month. $19/month fixed tier thereafter.",
          launchStrategy: "Publish open-source wrapper libraries for Next.js, showcase on IndieHackers, and post developer-friendly tutorials on YouTube.",
          competition: 30,
          demand: 80,
          uniqueness: 85,
          profitability: 75,
          marketScore: 87
        }
      ]
    });
  }

  // Fallback if no keywords matched (fallback default)
  if (gaps.length === 0) {
    gaps.push({
      title: "General Unmet User Frustrations",
      description: "Users are complaining about high subscription pricing models and lack of basic, responsive interfaces across early-stage SaaS apps.",
      category: "Miscellaneous",
      demandLevel: "Medium",
      sourceCommentIndexes: feedbacks.map((_, idx) => idx),
      opportunities: [
        {
          title: "SubLite",
          tagline: "Pay-as-you-go micro-subscriptions for single utility software.",
          description: "A unified marketplace and integration API enabling indie developers to offer pay-per-use pricing structures rather than fixed monthly tiers.",
          targetAudience: "Casual software consumers and trial users.",
          monetization: "10% transaction fee cut.",
          mvpFeatures: [
            "Unified pay-as-you-go customer portal",
            "Single developer SDK for usage-based tracking",
            "Instant micro-payment gateway API integrations"
          ],
          pricing: "Free to integrate, 10% commission on transaction revenue.",
          launchStrategy: "Write articles on the 'death of monthly subscriptions', share case studies on Twitter/X, and launch a launch-day discount on Product Hunt.",
          competition: 35,
          demand: 75,
          uniqueness: 90,
          profitability: 80,
          marketScore: 84
        }
      ]
    });
  }

  return { gaps };
}
