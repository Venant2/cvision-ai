import { NextResponse } from "next/server";
import { ai } from "@/lib/gemini";
import { Type, Schema } from "@google/genai";

const candidateSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    email: { type: Type.STRING },
    phone: { type: Type.STRING },
    linkedin: { type: Type.STRING },
    location: { type: Type.STRING },
    currentCompany: { type: Type.STRING },
    highestEducation: { type: Type.STRING },
    yearsOfExperience: { type: Type.INTEGER },
    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
    certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
    professionalSummary: { type: Type.STRING },
    overallMatchPercentage: { type: Type.INTEGER },
    experienceScore: { type: Type.INTEGER },
    skillsScore: { type: Type.INTEGER },
    educationScore: { type: Type.INTEGER },
    leadershipScore: { type: Type.INTEGER },
    industryScore: { type: Type.INTEGER },
    communicationScore: { type: Type.INTEGER },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
    aiSummary: { type: Type.STRING },
  },
  required: [
    "name", "email", "phone", "overallMatchPercentage", "experienceScore", "skillsScore",
    "educationScore", "leadershipScore", "industryScore", "communicationScore", "strengths",
    "weaknesses", "missingRequirements", "aiSummary", "skills", "yearsOfExperience"
  ]
};

export async function POST(req: Request) {
  try {
    const { jdText, cvText } = await req.json();

    const prompt = `
      You are an elite AI HR Recruiter. Analyze the following Candidate CV strictly against the provided Job Description.
      Extract all required candidate information and evaluate their fit.
      Score the candidate from 0 to 100 in the requested categories.
      Be objective and strict in your evaluation.

      JOB DESCRIPTION:
      ${jdText}

      CANDIDATE CV:
      ${cvText}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: candidateSchema,
        temperature: 0.1,
      }
    });

    return NextResponse.json(JSON.parse(response.text));
  } catch (error) {
    console.error("AI Analysis error:", error);
    return NextResponse.json({ error: "Failed to analyze CV" }, { status: 500 });
  }
}