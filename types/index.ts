export interface CandidateAnalysis {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  location: string;
  currentCompany: string;
  highestEducation: string;
  yearsOfExperience: number;
  skills: string[];
  certifications: string[];
  professionalSummary: string;
  overallMatchPercentage: number;
  experienceScore: number;
  skillsScore: number;
  educationScore: number;
  leadershipScore: number;
  industryScore: number;
  communicationScore: number;
  strengths: string[];
  weaknesses: string[];
  missingRequirements: string[];
  aiSummary: string;
  recommendation?: "Interview Immediately" | "Worth Interviewing" | "Reserve List" | "Reject";
  rank?: number;
}