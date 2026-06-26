/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Play, Settings, BookOpen, Trophy, ShieldAlert, Sparkles } from "lucide-react";
import { GameState, Character } from "../types";
import { audio } from "../utils/audio";

interface MainMenuProps {
  onStartGame: (selectedChar: Character) => void;
  onNavigate: (state: GameState) => void;
  characters: Character[];
}

export default function MainMenu({ onStartGame, onNavigate, characters }: MainMenuProps) {
  const [selectedCharId, setSelectedCharId] = useState<string>(characters[0].id);
  const selectedChar = characters.find((c) => c.id === selectedCharId) || characters[0];

  const handleSelectChar = (id: string) => {
    audio.playClick();
    setSelectedCharId(id);
  };

  const handlePlay = () => {
    audio.playLevelUp();
    onStartGame(selectedChar);
  };

  return (
    <div id="main-menu-container" className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans select-none relative overflow-hidden" style={{ backgroundImage: "radial-gradient(circle at 70% 30%, #1c1313 0%, #000000 70%)" }}>
      {/* Dynamic Ambient Background Sparkles/Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:35px_35px] opacity-25 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black pointer-events-none" />

      {/* Subtle red/warm glow */}
      <div className="absolute top-1/3 left-2/3 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[600px] h-[350px] md:h-[600px] bg-red-950/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />

      <div className="w-full max-w-5xl flex flex-col gap-6 relative z-10 p-2 md:p-4 my-auto">
        
        {/* ELEGANT BENTO HEADER */}
        <header className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4 border-b border-white/10 pb-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <img
              id="game-logo"
              src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/logo_fj2ctz.png"
              alt="Dan Sai Adventure Logo"
              className="h-16 w-auto object-contain drop-shadow-[0_0_20px_rgba(220,38,38,0.25)] transition-transform duration-300 hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 id="game-title" className="text-4xl md:text-5xl font-extrabold tracking-tight text-white font-kanit">
                DAN SAI <span className="text-red-600">ADVENTURE</span>
              </h1>
              <p className="text-[10px] md:text-xs tracking-[0.3em] text-zinc-500 font-mono uppercase mt-1">
                ตํานานผจญภัยเมืองด่านซ้าย & ผีตาโขนอันลือลั่น
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end justify-center">
            <span className="text-[10px] font-mono tracking-widest text-red-500 bg-red-950/40 border border-red-500/20 px-2.5 py-0.5 rounded-full uppercase font-bold">
              V.1.0.4 Early Access Build
            </span>
            <span className="text-[9px] text-zinc-500 mt-1 font-sans">
              สืบสานงานบุญหลวงประเพณีผีตาโขนโบราณ
            </span>
          </div>
        </header>

        {/* BENTO GRID LAYOUT CONTAINER */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          
          {/* Card A: Mask Selection (col-span-4, row-span-2) */}
          <div className="col-span-1 md:col-span-4 md:row-span-2 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between backdrop-blur-md hover:border-white/20 transition-all shadow-[0_0_15px_rgba(255,255,255,0.02)]">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs md:text-sm font-bold text-red-500 uppercase tracking-widest font-kanit">
                  — เลือกหน้ากากผีตาโขนคู่ใจของคุณ (Mask Selection) —
                </h3>
                <span className="text-[10px] font-mono text-zinc-500">เลือกรับบทบาทผู้กล้า</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {characters.map((char) => {
                  const isSelected = char.id === selectedCharId;
                  return (
                    <button
                      key={char.id}
                      id={`char-select-${char.id}`}
                      onClick={() => handleSelectChar(char.id)}
                      className={`relative p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all transform active:scale-95 ${
                        isSelected
                          ? "bg-red-600/10 border-red-600 text-red-400 shadow-lg shadow-red-500/10"
                          : "bg-white/5 border-white/5 text-zinc-500 hover:border-white/10 hover:text-zinc-300"
                      }`}
                    >
                      {/* Glowing active indicator */}
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_#ef4444]" />
                      )}

                      <span
                        className="text-3xl filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
                        style={{ textShadow: isSelected ? `0 0 10px ${char.color}` : "none" }}
                      >
                        🎭
                      </span>

                      <span className="text-xs md:text-sm font-extrabold uppercase tracking-wide font-kanit">
                        {char.name}
                      </span>

                      <span
                        className="text-[9px] md:text-[10px] py-0.5 px-2 rounded-full font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: isSelected ? `${char.color}20` : "rgba(255,255,255,0.05)",
                          color: isSelected ? char.color : "#71717a",
                        }}
                      >
                        {char.maskType}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selection description / Attributes */}
            <motion.div
              key={selectedCharId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mt-6 bg-white/5 p-4 rounded-2xl border border-white/5 flex flex-col gap-1 text-left"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedChar.color }} />
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">คุณสมบัติและความสามารถเด่น</span>
              </div>
              <p className="text-sm text-zinc-200 font-bold mt-1">
                <span className="text-red-500 font-extrabold">ความเด่น:</span> {selectedChar.ability}
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed mt-1 font-sans">
                {selectedChar.description}
              </p>
            </motion.div>
          </div>

          {/* Card B: Start Game (col-span-2, row-span-1) */}
          <div
            id="start-game-btn"
            onClick={handlePlay}
            className="col-span-1 md:col-span-2 bg-gradient-to-br from-red-600 to-red-950 p-6 rounded-3xl flex flex-col justify-between cursor-pointer hover:from-red-500 hover:to-red-900 border border-red-500/30 shadow-[0_0_20px_rgba(220,38,38,0.15)] transition-all group min-h-[170px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono tracking-widest text-red-200/60 uppercase">เริ่มการผจญภัย</span>
              <Play className="w-5 h-5 text-red-200 fill-current group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-white font-kanit tracking-wide uppercase leading-none">
                เข้าสู่เกมผจญภัย
              </h2>
              <p className="text-[10px] text-red-200/70 mt-1 font-sans">
                เริ่มออกผจญภัยและสะสมแต้มความดีงามกับหน้ากาก {selectedChar.name} คันนี้!
              </p>
            </div>
          </div>

          {/* Card C: Quick Controller Config / Options (col-span-2, row-span-1) */}
          <div
            id="goto-options-btn"
            onClick={() => {
              audio.playClick();
              onNavigate("OPTIONS");
            }}
            className="col-span-1 md:col-span-2 bg-white/5 border border-white/10 hover:border-white/20 p-6 rounded-3xl flex flex-col justify-between cursor-pointer transition-all hover:bg-white/10 min-h-[170px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">CONTROLS CONFIG</span>
              <Settings className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-zinc-200 font-kanit leading-none">
                การตั้งค่าปุ่ม
              </h2>
              <div className="flex gap-2.5 mt-2">
                <span className="text-[10px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded text-zinc-400 font-bold uppercase">WASD</span>
                <span className="text-[10px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded text-zinc-400 font-bold uppercase">ARROWS</span>
                <span className="text-[10px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded text-zinc-400 font-bold uppercase">CUSTOM</span>
              </div>
            </div>
          </div>

          {/* Card D: How to play (col-span-3, row-span-1) */}
          <div
            id="goto-rules-btn"
            onClick={() => {
              audio.playClick();
              onNavigate("HOW_TO_PLAY");
            }}
            className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 hover:border-white/20 p-6 rounded-3xl flex flex-col justify-between cursor-pointer transition-all hover:bg-white/10 min-h-[130px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">GUIDEBOOK</span>
              <BookOpen className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-zinc-200 font-kanit">
                วิธีการเล่น (How To Play)
              </h2>
              <p className="text-[10px] text-zinc-500 mt-1">
                อ่านคำแนะนำการบูชาผีตาโขน กระติ๊บข้าวเหนียว และหมากกะแหล่งโบราณ
              </p>
            </div>
          </div>

          {/* Card E: High Scores / Hall of fame (col-span-3, row-span-1) */}
          <div
            id="goto-scores-btn"
            onClick={() => {
              audio.playClick();
              onNavigate("SCORES");
            }}
            className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 hover:border-white/20 p-6 rounded-3xl flex flex-col justify-between cursor-pointer transition-all hover:bg-white/10 min-h-[130px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">HALL OF FAME</span>
              <Trophy className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-zinc-200 font-kanit">
                ทำเนียบผู้กล้า (Leaderboard)
              </h2>
              <p className="text-[10px] text-zinc-500 mt-1">
                ดูสถิตินักเดินทางที่สลักชื่อสะสมคะแนนบุญสูงสุดในแผ่นดินด่านซ้าย
              </p>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <footer className="text-center text-[10px] text-zinc-600 font-medium font-kanit tracking-wide mt-4 border-t border-white/5 pt-4">
          ด่านซ้ายแอดเวนเจอร์ • พัฒนาเพื่อสืบสานงานบุญหลวงประเพณีผีตาโขนโบราณ จังหวัดเลย
        </footer>
      </div>
    </div>
  );
}
