"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, X, Sparkles, Download, Copy, CheckCircle2, ChevronRight, Briefcase, GraduationCap, MapPin, Mail, Phone, ExternalLink } from "lucide-react";
import { CandidateAnalysis } from "@/types";
import { LoadingScreen } from "@/components/LoadingScreen";
import { generatePDFReport } from "@/lib/pdf-export";
import { cn } from "@/lib/utils";

export default function App() {
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [cvFiles, setCvFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<CandidateAnalysis[]>([]);
  const jdInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const handleJdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) setJdFile(e.dataTransfer.files[0]);
  };

  const handleCvDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setCvFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const removeCv = (index: number) => {
    setCvFiles(cvFiles.filter((_, i) => i !== index));
  };

  const extractText = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/extract", { method: "POST", body: formData });
    const data = await res.json();
    return data.text;
  };

  const analyzeCandidates = async () => {
    if (!jdFile || cvFiles.length === 0) return;
    setIsProcessing(true);

    try {
      const jdText = await extractText(jdFile);
      
      const analysisPromises = cvFiles.map(async (file) => {
        const cvText = await extractText(file);
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jdText, cvText })
        });
        return await res.json() as CandidateAnalysis;
      });

      const candidates = await Promise.all(analysisPromises);
      
      // Ranking Logic
      candidates.sort((a, b) => b.overallMatchPercentage - a.overallMatchPercentage);
      
      candidates.forEach((c, i) => {
        c.rank = i + 1;
        if (i < 5) c.recommendation = "Interview Immediately";
        else if (i < 15) c.recommendation = "Worth Interviewing";
        else if (i < 30) c.recommendation = "Reserve List";
        else c.recommendation = "Reject";
      });

      setResults(candidates);
    } catch (error) {
      console.error(error);
      alert("An error occurred during analysis. Check the console.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (results.length > 0) {
    return <Dashboard results={results} onReset={() => setResults([])} />;
  }

  return (
    <main className="min-h-screen p-8 md:p-16 max-w-5xl mx-auto flex flex-col items-center justify-center">
      <LoadingScreen isVisible={isProcessing} />
      
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold tracking-tight mb-4 text-foreground flex items-center justify-center gap-3">
          CVision AI
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Upload a Job Description and candidate CVs. Let AI identify your strongest candidates instantly.
        </p>
      </div>

      <div className="w-full grid md:grid-cols-2 gap-8 mb-12">
        {/* JD Upload */}
        <div 
          className={cn(
            "p-8 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center text-center transition-all bg-card/50 backdrop-blur-sm",
            jdFile ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          )}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleJdDrop}
          onClick={() => jdInputRef.current?.click()}
        >
          <input type="file" className="hidden" ref={jdInputRef} onChange={(e) => e.target.files && setJdFile(e.target.files[0])} accept=".pdf,.docx,.txt" />
          
          {jdFile ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
              <FileText className="w-12 h-12 text-primary mb-3" />
              <p className="font-medium text-foreground">{jdFile.name}</p>
              <p className="text-xs text-muted-foreground mt-1">Click to replace</p>
            </motion.div>
          ) : (
            <>
              <Upload className="w-10 h-10 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-1">Job Description</h3>
              <p className="text-sm text-muted-foreground">Drag & Drop or Click to upload PDF, DOCX, TXT</p>
            </>
          )}
        </div>

        {/* CVs Upload */}
        <div 
          className={cn(
            "p-8 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center text-center transition-all bg-card/50 backdrop-blur-sm",
            cvFiles.length > 0 ? "border-primary bg-primary/5 border-solid" : "border-border hover:border-primary/50"
          )}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleCvDrop}
        >
          <input type="file" multiple className="hidden" ref={cvInputRef} onChange={(e) => e.target.files && setCvFiles([...cvFiles, ...Array.from(e.target.files)])} accept=".pdf,.docx,.txt" />
          
          {cvFiles.length > 0 ? (
            <div className="w-full h-full flex flex-col max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex justify-between items-center mb-4 sticky top-0 bg-background/80 backdrop-blur pb-2 z-10">
                <span className="font-semibold text-sm">{cvFiles.length} Resumes Added</span>
                <button onClick={(e) => { e.stopPropagation(); cvInputRef.current?.click(); }} className="text-xs bg-secondary px-3 py-1 rounded-full hover:bg-secondary/80">Add More</button>
              </div>
              <div className="flex flex-col gap-2">
                {cvFiles.map((f, i) => (
                  <div key={i} className="flex items-center justify-between bg-card p-3 rounded-xl border text-sm text-left">
                    <span className="truncate max-w-[200px] text-foreground font-medium">{f.name}</span>
                    <button onClick={(e) => { e.stopPropagation(); removeCv(i); }} className="text-muted-foreground hover:text-destructive transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div onClick={() => cvInputRef.current?.click()} className="flex flex-col items-center w-full h-full cursor-pointer">
              <Briefcase className="w-10 h-10 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-1">Candidate CVs (20-100)</h3>
              <p className="text-sm text-muted-foreground">Drag & Drop or Click to upload multiple files</p>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={analyzeCandidates}
        disabled={!jdFile || cvFiles.length === 0}
        className="group relative flex items-center gap-3 bg-foreground text-background px-10 py-5 rounded-full text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-all shadow-xl hover:shadow-primary/20"
      >
        <Sparkles className="w-5 h-5 group-hover:animate-pulse" />
        Analyze Candidates
        <ChevronRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
      </button>
    </main>
  );
}

function Dashboard({ results, onReset }: { results: CandidateAnalysis[], onReset: () => void }) {
  const topMatch = results[0];
  const avgScore = Math.round(results.reduce((acc, c) => acc + c.overallMatchPercentage, 0) / results.length);
  const lowestScore = results[results.length - 1].overallMatchPercentage;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getBadgeColor = (rec?: string) => {
    switch (rec) {
      case "Interview Immediately": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Worth Interviewing": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "Reserve List": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      default: return "bg-red-500/10 text-red-500 border-red-500/20";
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-3xl border shadow-sm">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="text-primary w-6 h-6" /> Analysis Complete
            </h1>
            <p className="text-muted-foreground mt-1">Processed {results.length} candidates successfully.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => generatePDFReport(results)} className="flex items-center gap-2 px-5 py-2.5 bg-secondary text-secondary-foreground font-medium rounded-full hover:bg-secondary/80 transition">
              <Download className="w-4 h-4" /> Export PDF
            </button>
            <button onClick={onReset} className="px-5 py-2.5 text-muted-foreground hover:text-foreground font-medium transition">
              Start New
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Candidates" value={results.length.toString()} />
          <StatCard label="Average Match" value={`${avgScore}%`} />
          <StatCard label="Highest Score" value={`${topMatch.overallMatchPercentage}%`} />
          <StatCard label="Lowest Score" value={`${lowestScore}%`} />
        </div>

        {/* Candidate List */}
        <div className="space-y-6">
          {results.map((candidate, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-card border rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col md:flex-row gap-8"
            >
              {/* Left Column: Info & Rank */}
              <div className="flex-1 space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl font-bold text-muted-foreground/30">#{candidate.rank}</span>
                      <h2 className="text-2xl font-bold text-foreground">{candidate.name}</h2>
                    </div>
                    <div className={cn("inline-flex px-3 py-1 rounded-full text-xs font-semibold border", getBadgeColor(candidate.recommendation))}>
                      {candidate.recommendation}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black text-primary">{candidate.overallMatchPercentage}%</div>
                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Match Score</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Briefcase className="w-4 h-4"/> {candidate.currentCompany || "Unemployed"} ({candidate.yearsOfExperience} yrs)</div>
                  <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4"/> {candidate.highestEducation}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4"/> {candidate.location}</div>
                  {candidate.linkedin && <a href={candidate.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary transition"><ExternalLink className="w-4 h-4"/> LinkedIn</a>}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => copyToClipboard(candidate.email)} className="flex-1 flex items-center justify-center gap-2 py-2 bg-secondary rounded-xl text-sm font-medium hover:bg-secondary/80 transition">
                    <Mail className="w-4 h-4" /> Email
                  </button>
                  <button onClick={() => copyToClipboard(candidate.phone)} className="flex-1 flex items-center justify-center gap-2 py-2 bg-secondary rounded-xl text-sm font-medium hover:bg-secondary/80 transition">
                    <Phone className="w-4 h-4" /> Phone
                  </button>
                </div>
              </div>

              {/* Middle Column: Scores */}
              <div className="flex-1 space-y-4 bg-muted/30 p-6 rounded-3xl">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Detailed Breakdown</h3>
                <ScoreBar label="Experience" score={candidate.experienceScore} />
                <ScoreBar label="Skills" score={candidate.skillsScore} />
                <ScoreBar label="Education" score={candidate.educationScore} />
                <ScoreBar label="Leadership" score={candidate.leadershipScore} />
                <ScoreBar label="Industry" score={candidate.industryScore} />
              </div>

              {/* Right Column: AI Analysis */}
              <div className="flex-1 space-y-5">
                <div>
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Top Strengths</h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.strengths.slice(0, 3).map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium border border-green-500/20">{s}</span>
                    ))}
                  </div>
                </div>
                {candidate.missingRequirements.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2"><X className="w-4 h-4 text-red-500" /> Missing Requirements</h3>
                    <div className="flex flex-wrap gap-2">
                      {candidate.missingRequirements.slice(0, 3).map((m, i) => (
                        <span key={i} className="px-3 py-1 bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium border border-red-500/20">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-foreground mb-2 text-sm">AI Summary</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed bg-card border p-4 rounded-2xl">{candidate.aiSummary}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-card border p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm">
      <div className="text-3xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{label}</div>
    </div>
  );
}

function ScoreBar({ label, score }: { label: string, score: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-medium">
        <span className="text-foreground">{label}</span>
        <span className="text-muted-foreground">{score}/100</span>
      </div>
      <div className="h-2 w-full bg-border rounded-full overflow-hidden">
        <div 
          className="h-full bg-foreground rounded-full transition-all duration-1000" 
          style={{ width: `${score}%` }} 
        />
      </div>
    </div>
  );
}