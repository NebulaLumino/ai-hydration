import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { activityType, environment, sweatRate, bodyWeight, duration, intensity, hasElectrolytes } = await req.json();

    if (!activityType || !bodyWeight || !duration) {
      return NextResponse.json({ error: "Activity type, body weight, and session duration are required." }, { status: 400 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = "You are an expert sports hydration scientist and exercise physiologist. Provide evidence-based hydration and electrolyte strategies for athletes.";

    const userPrompt = `Create a comprehensive personalized hydration and electrolyte strategy based on:

- Activity Type: ${activityType}
- Training Environment: ${environment || "Not specified"}
- Body Weight: ${bodyWeight} kg
- Session Duration: ${duration} minutes
- Intensity: ${intensity}
- Estimated Sweat Rate: ${sweatRate || "Not specified — calculate based on typical values for this activity"}
- Current Electrolyte Supplement Habits: ${hasElectrolytes}

Please provide:

1. **Estimated Sweat Loss Calculation** — Calculate expected sweat loss for a ${duration}-minute session at ${intensity} intensity in a ${environment || "typical"} environment for a ${bodyWeight} kg athlete. Use the formula: sweat loss (L) ≈ sweat rate (L/hr) × duration (hr).
2. **Fluid Intake Guidelines** — Pre-hydration, during exercise, and post-exercise fluid needs in ml and oz. Include a hydration schedule.
3. **Electrolyte Replacement Strategy** — Sodium, potassium, magnesium, and chloride needs for this athlete. Recommend electrolyte concentrations for sports drinks.
4. **Sodium Loss Estimate** — Calculate estimated sodium loss based on sweat rate (assume 400-900 mg sodium/L sweat depending on intensity).
5. **Electrolyte Supplement Recommendations** — Specific products or DIY recipe for an electrolyte drink that matches their needs. Include sodium, potassium, magnesium quantities.
6. **Hydration Before, During & After** — Timing and volumes for each phase. Include pre-exercise hydration (2-3 hours before) and post-exercise rehydration.
7. **Sodium Loading Protocol** (if relevant) — For long-duration events (&gt;90 min), a pre-race sodium loading strategy.
8. **Signs of Dehydration to Monitor** — Thirst, urine color, body weight changes, performance decline.
9. **Overhydration / Hyponatremia Warning** — When excessive fluid intake can be dangerous.
10. **Electrolyte Product Options** — If they currently ${hasElectrolytes === "never" ? "do not supplement electrolytes" : "supplement " + hasElectrolytes}, recommend how to integrate electrolyte strategy.

Format with clear sections, specific numbers (ml, mg, mmol/L), and a sample hydration timeline.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (error: any) {
    console.error("DeepSeek API error:", error?.message || error);
    return NextResponse.json(
      { error: "Failed to generate hydration strategy. Please try again." },
      { status: 500 }
    );
  }
}
