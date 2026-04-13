/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
 Cat,
 Send,
 RotateCcw,
 Info,
 X,
 MessageSquare,
 AlertCircle,
 CheckCircle2,
} from "lucide-react";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: "AIzaSyCP3XiTUbEcfDiMqk0FaMhL5JVX3pvI_y8" });

interface Judgment {
 verdict: string;
 guiltyParty: string;
 advice: string;
 catMood: "stern" | "playful" | "sleepy" | "wise";
}

// Cat Illustration Component
const CatJudgeIllustration = ({ mood = "wise" }: { mood?: string }) => {
 return (
  <motion.div
   animate={{
    y: [0, -4, 0],
    rotate: [0, 1, -1, 0],
   }}
   transition={{
    duration: 5,
    repeat: Infinity,
    ease: "easeInOut",
   }}
   className="relative w-48 h-48 flex items-center justify-center"
  >
   <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
    {/* Body */}
    <path
     d="M50 150 Q50 80 100 80 Q150 80 150 150 L150 160 Q100 170 50 160 Z"
     fill="black"
    />
    {/* Ears */}
    <path d="M60 85 L45 50 L80 82 Z" fill="black" />
    <path d="M140 85 L155 50 L120 82 Z" fill="black" />
    {/* Eyes */}
    <circle cx="80" cy="115" r="12" fill="white" />
    <circle cx="120" cy="115" r="12" fill="white" />
    <circle cx="80" cy="115" r="5" fill="black" />
    <circle cx="120" cy="115" r="5" fill="black" />
    {/* Nose */}
    <path d="M95 130 L105 130 L100 135 Z" fill="white" opacity="0.8" />
    {/* Whiskers */}
    <line
     x1="65"
     y1="135"
     x2="40"
     y2="130"
     stroke="white"
     strokeWidth="1"
     opacity="0.5"
    />
    <line
     x1="65"
     y1="142"
     x2="40"
     y2="145"
     stroke="white"
     strokeWidth="1"
     opacity="0.5"
    />
    <line
     x1="135"
     y1="135"
     x2="160"
     y2="130"
     stroke="white"
     strokeWidth="1"
     opacity="0.5"
    />
    <line
     x1="135"
     y1="142"
     x2="160"
     y2="145"
     stroke="white"
     strokeWidth="1"
     opacity="0.5"
    />
   </svg>

   {/* Judge Gavel or Hat could be added here */}
   <div className="absolute top-4 right-4 bg-black text-white text-[8px] font-bold px-2 py-1 rounded-full border border-white/20">
    JUDGE
   </div>
  </motion.div>
 );
};

export default function App() {
 const [input, setInput] = useState("");
 const [isJudging, setIsJudging] = useState(false);
 const [result, setResult] = useState<Judgment | null>(null);
 const [error, setError] = useState<string | null>(null);
 const [progress, setProgress] = useState(0);

 useEffect(() => {
  let interval: NodeJS.Timeout;
  if (isJudging) {
   setProgress(0);
   interval = setInterval(() => {
    setProgress((prev) => {
     if (prev >= 100) return 100;
     return prev + Math.random() * 15;
    });
   }, 300);
  }
  return () => clearInterval(interval);
 }, [isJudging]);

 const handleJudge = async () => {
  if (!input.trim()) return;

  setIsJudging(true);
  setError(null);

  try {
   const prompt = `
        你是一位“猫猫法官”，专门负责判定人类的感情纠纷。你的性格傲娇、睿智、偶尔毒舌，但总能一针见血。
        请根据以下用户描述的感情问题，给出一个判定。
        
        要求：
        1. 判定过错方（可以是男方、女方、双方、或者“猫猫觉得你们都在无理取闹”）。
        2. 给出猫猫视角的建议。
        3. 语言风格要像猫，多用“喵”、“愚蠢的人类”等词汇。
        4. 输出格式必须是 JSON，包含以下字段：
           - verdict: 简短的判决词
           - guiltyParty: 过错方
           - advice: 猫猫建议
           - catMood: 猫猫的心情 (stern, playful, sleepy, wise)

        用户描述：${input}
      `;

   const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
     responseMimeType: "application/json",
    },
   });

   const text = response.text;
   if (text) {
    const parsed = JSON.parse(text);
    setResult(parsed);
   } else {
    throw new Error("无法解析猫猫的旨意喵...");
   }
  } catch (err) {
   console.error(err);
   setError("猫猫法官现在不想理你，请稍后再试喵。");
  } finally {
   setIsJudging(false);
  }
 };

 const reset = () => {
  setInput("");
  setResult(null);
  setError(null);
 };

 return (
  <div className="min-h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A] selection:bg-black selection:text-white p-6 flex flex-col items-center justify-center">
   <div className="w-full max-w-md bg-white rounded-[40px] shadow-sm overflow-hidden flex flex-col min-h-[600px] relative">
    {/* Header */}
    <div className="p-8 flex justify-between items-center z-10">
     <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
       <Cat className="text-white w-5 h-5" />
      </div>
      <span className="font-bold tracking-tight text-sm">CatFocus Judge</span>
     </div>
     {!result && !isJudging && input && (
      <button
       onClick={() => setInput("")}
       className="px-4 py-1.5 bg-gray-100 text-gray-500 rounded-full text-xs font-bold hover:bg-gray-200 transition-colors"
      >
       Skip
      </button>
     )}
     {(result || error) && (
      <button
       onClick={reset}
       className="p-2 hover:bg-gray-100 rounded-full transition-colors"
      >
       <X className="w-5 h-5 text-gray-400" />
      </button>
     )}
    </div>

    <main className="flex-1 flex flex-col px-8 pb-8">
     <AnimatePresence mode="wait">
      {!result && !isJudging ? (
       <motion.div
        key="input"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="flex-1 flex flex-col items-center justify-center text-center space-y-8"
       >
        {/* Cat Illustration */}
        <div className="relative w-56 h-56 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100/50">
         <CatJudgeIllustration />
        </div>

        <div className="space-y-2">
         <h1 className="text-2xl font-bold">猫猫感情判定所</h1>
         <p className="text-gray-400 text-sm">愚蠢的人类，又在为感情烦恼吗？</p>
        </div>

        <div className="w-full space-y-4">
         <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="在这里输入你们的纠纷描述..."
          className="w-full h-32 p-4 bg-gray-50 rounded-3xl border-none focus:ring-2 focus:ring-black resize-none text-sm transition-all placeholder:text-gray-300"
         />
         <button
          onClick={handleJudge}
          disabled={!input.trim()}
          className="w-full py-4 bg-black text-white rounded-full font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:bg-gray-200 disabled:cursor-not-allowed"
         >
          <Send className="w-4 h-4" />
          开始判定
         </button>
        </div>
       </motion.div>
      ) : isJudging ? (
       <motion.div
        key="judging"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex-1 flex flex-col items-center justify-center space-y-12"
       >
        <div className="relative w-56 h-56 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100/50">
         <CatJudgeIllustration />
        </div>

        <div className="w-full space-y-6 text-center">
         <div className="space-y-1">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
           Cat is judging...
          </p>
          <h2 className="text-4xl font-black tracking-tighter">
           {Math.floor(progress)}%
          </h2>
         </div>

         <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
           className="h-full bg-black"
           animate={{ width: `${progress}%` }}
           transition={{ type: "spring", bounce: 0, duration: 0.5 }}
          />
         </div>

         <button
          onClick={() => setIsJudging(false)}
          className="px-6 py-2 bg-gray-100 text-gray-500 rounded-full text-xs font-bold hover:bg-gray-200 transition-colors"
         >
          Give up
         </button>
        </div>
       </motion.div>
      ) : (
       <motion.div
        key="result"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex flex-col space-y-6"
       >
        <div className="bg-gray-50 rounded-[32px] p-6 space-y-6 border border-gray-100">
         <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center">
           <Cat className="text-white w-6 h-6" />
          </div>
          <div>
           <h2 className="font-bold text-lg leading-tight">
            {result?.verdict}
           </h2>
           <p className="text-xs text-gray-400">判决已生效喵</p>
          </div>
         </div>

         <div className="space-y-4">
          <div className="space-y-1">
           <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
            过错方
           </p>
           <p className="font-medium text-red-500 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {result?.guiltyParty}
           </p>
          </div>

          <div className="space-y-1">
           <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
            猫猫建议
           </p>
           <div className="bg-white p-4 rounded-2xl text-sm leading-relaxed text-gray-600 border border-gray-100">
            {result?.advice}
           </div>
          </div>
         </div>
        </div>

        <button
         onClick={reset}
         className="w-full py-4 bg-gray-100 text-black rounded-full font-bold flex items-center justify-center gap-2 hover:bg-gray-200 active:scale-[0.98] transition-all"
        >
         <RotateCcw className="w-4 h-4" />
         再次判定
        </button>
       </motion.div>
      )}
     </AnimatePresence>
    </main>

    {/* Footer info */}
    {/* <div className="px-8 py-6 border-t border-gray-50 flex justify-center">
     <p className="text-[10px] text-gray-300 uppercase tracking-widest font-medium">
      © 2026 CatFocus Justice System
     </p>
    </div> */}

    {/* Error Toast */}
    <AnimatePresence>
     {error && (
      <motion.div
       initial={{ opacity: 0, y: 50 }}
       animate={{ opacity: 1, y: 0 }}
       exit={{ opacity: 0, y: 50 }}
       className="absolute bottom-24 left-8 right-8 bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3"
      >
       <AlertCircle className="text-red-500 w-5 h-5 shrink-0" />
       <p className="text-xs text-red-700 font-medium">{error}</p>
       <button onClick={() => setError(null)} className="ml-auto">
        <X className="w-4 h-4 text-red-300" />
       </button>
      </motion.div>
     )}
    </AnimatePresence>
   </div>
  </div>
 );
}
