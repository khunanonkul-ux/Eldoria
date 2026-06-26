/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Trophy, ArrowLeft, Trash2, Calendar, Star } from "lucide-react";
import { HighScore } from "../types";
import { audio } from "../utils/audio";

interface HighScoresProps {
  onBack: () => void;
}

export default function HighScores({ onBack }: HighScoresProps) {
  const [scores, setScores] = useState<HighScore[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("dansai_high_scores");
    if (saved) {
      setScores(JSON.parse(saved));
    } else {
      // Seed some flavor scores themed around local Dan Sai lore
      const seedScores: HighScore[] = [
        { name: "เซียนด่านซ้าย (Dan Sai Master)", score: 2450, level: 3, mask: "หน้ากากทองคำ (Golden Mask)", date: "2026-06-25" },
        { name: "ผีตาโขนดุ๊กดิ๊ก", score: 1820, level: 2, mask: "หน้ากากแดงชาด (Red Mask)", date: "2026-06-24" },
        { name: "หนุ่มเลยใจดี", score: 1200, level: 2, mask: "หน้ากากครามคราม (Blue Mask)", date: "2026-06-23" },
        { name: "ท่องเที่ยววิถีไทย", score: 850, level: 1, mask: "หน้ากากทองคำ (Golden Mask)", date: "2026-06-22" },
      ];
      localStorage.setItem("dansai_high_scores", JSON.stringify(seedScores));
      setScores(seedScores);
    }
  }, []);

  const clearScores = () => {
    if (window.confirm("คุณต้องการลบสถิติคะแนนสูงสุดทั้งหมดจริงหรือไม่?")) {
      audio.playHit();
      localStorage.removeItem("dansai_high_scores");
      setScores([]);
    }
  };

  return (
    <div id="high-scores-container" className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans select-none relative overflow-hidden" style={{ backgroundImage: "radial-gradient(circle at 70% 30%, #1c1313 0%, #000000 70%)" }}>
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:30px_30px] opacity-20 pointer-events-none" />

      {/* Subtle red/warm glow */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-red-950/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-4xl relative z-10 flex flex-col gap-6"
      >
        {/* Header Block */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/10 pb-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-red-500 animate-pulse" />
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-wide font-kanit uppercase">
                ทำเนียบผู้กล้า <span className="text-red-500">(Leaderboard)</span>
              </h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                ทำเนียบผู้ผจญภัยที่สะสมคะแนนบุญสูงสุดในพิธีผีตาโขนด่านซ้าย
              </p>
            </div>
          </div>
          <button
            id="back-to-menu-header-btn"
            onClick={() => {
              audio.playClick();
              onBack();
            }}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            กลับสู่เมนูหลัก
          </button>
        </header>

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          
          {/* Main Card: Leaderboard Table (col-span-6) */}
          <div className="col-span-1 md:col-span-6 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all shadow-[0_0_20px_rgba(255,255,255,0.01)]">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">TOP ADVENTURERS</span>
                <span className="text-[10px] font-mono text-red-400">อัปเดตสถิติล่าสุด</span>
              </div>

              {/* Scores Table */}
              <div className="bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
                {scores.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500">
                    <Star className="w-10 h-10 text-zinc-700 mx-auto mb-2" />
                    ไม่มีสถิติคะแนนบันทึกในระบบในตอนนี้
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    <div className="grid grid-cols-12 gap-2 bg-white/5 p-4 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      <span className="col-span-1 text-center">อันดับ</span>
                      <span className="col-span-4">ผู้กล้าด่านซ้าย</span>
                      <span className="col-span-3">หน้ากากคู่กาย</span>
                      <span className="col-span-2 text-center">ด่านสูงสุด</span>
                      <span className="col-span-2 text-right">คะแนนรวม</span>
                    </div>

                    {scores.map((scoreObj, index) => {
                      const isTopThree = index < 3;
                      const medalColors = ["text-yellow-400", "text-zinc-300", "text-amber-600"];
                      
                      return (
                        <div
                          key={index}
                          id={`high-score-row-${index}`}
                          className={`grid grid-cols-12 gap-2 p-4 items-center text-xs md:text-sm transition-colors hover:bg-white/5 ${
                            index === 0 ? "bg-red-500/5" : ""
                          }`}
                        >
                          {/* Rank */}
                          <div className="col-span-1 flex items-center justify-center font-extrabold text-sm md:text-base">
                            {isTopThree ? (
                              <span className={`${medalColors[index]} drop-shadow-[0_0_8px_currentColor]`}>
                                ★{index + 1}
                              </span>
                            ) : (
                              <span className="text-zinc-600 font-mono text-xs md:text-sm">{index + 1}</span>
                            )}
                          </div>

                          {/* Name */}
                          <div className="col-span-4 font-bold truncate text-zinc-100">
                            <span className="truncate">{scoreObj.name}</span>
                          </div>

                          {/* Mask selected */}
                          <div className="col-span-3 text-[10px] md:text-xs text-zinc-400 font-medium truncate">
                            {scoreObj.mask}
                          </div>

                          {/* Max Level */}
                          <div className="col-span-2 text-center font-mono font-bold text-zinc-300 text-xs md:text-sm">
                            ด่าน {scoreObj.level}
                          </div>

                          {/* Score */}
                          <div className="col-span-2 text-right font-mono font-black text-red-400 text-sm md:text-base">
                            {scoreObj.score.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Buttons Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6">
          <button
            id="back-from-scores-btn"
            onClick={() => {
              audio.playClick();
              onBack();
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white px-8 py-3.5 rounded-2xl font-bold text-sm transition-all transform hover:scale-[1.03] w-full sm:w-auto justify-center shadow-lg shadow-red-950/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            ย้อนกลับไปเมนูหลัก
          </button>

          {scores.length > 0 && (
            <button
              id="clear-scores-btn"
              onClick={clearScores}
              className="flex items-center justify-center gap-1.5 text-[10px] md:text-xs text-zinc-500 hover:text-red-400 transition-colors py-2 px-3.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 w-full sm:w-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              รีเซ็ตทำเนียบคะแนนทั้งหมด
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
