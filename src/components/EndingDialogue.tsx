import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Character, HighScore } from "../types";
import { audio } from "../utils/audio";
import { Award, CheckCircle, RefreshCw, Trophy, Volume2, Landmark } from "lucide-react";

interface EndingDialogueProps {
  selectedChar: Character;
  score: number;
  onBackToMenu: () => void;
  saveHighScore: (name: string) => void;
  isScoreSaved: boolean;
}

export default function EndingDialogue({
  selectedChar,
  score,
  onBackToMenu,
  saveHighScore,
  isScoreSaved,
}: EndingDialogueProps) {
  const [npcX, setNpcX] = useState<number>(120); // starts offscreen right (%)
  const [isNpcWalking, setIsNpcWalking] = useState<boolean>(true);
  const [dialogueStarted, setDialogueStarted] = useState<boolean>(false);
  const [activeLineIndex, setActiveLineIndex] = useState<number>(0);
  const [typedText, setTypedText] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showFinishScreen, setShowFinishScreen] = useState<boolean>(false);
  const [playerName, setPlayerName] = useState<string>("");

  // Sprite animation frames
  const [playerFrame, setPlayerFrame] = useState<number>(0);
  const [npcFrame, setNpcFrame] = useState<number>(0);

  const typewriterTimerRef = useRef<NodeJS.Timeout | null>(null);

  // RPG Dialogue Lines (exactly 8 sentences praising the character)
  const DIALOGUE_LINES = [
    {
      speaker: "NPC",
      name: "พ่อใหญ่บุญส่ง (ผู้อาวุโสแห่งด่านซ้าย)",
      text: "โอ้โห! ดั่งสิ่งศักดิ์สิทธิ์ประทานพร! ข้าไม่เคยพบผู้ใดกล้าหาญแกร่งกล้า ปราบพญาผีขุนต้นลงได้เช่นนี้มาก่อนเลย!",
      side: "right",
    },
    {
      speaker: "PLAYER",
      name: selectedChar.name,
      text: "พญาผีขุนต้นเพียงแค่ต้องการความเคารพและสงบสุข บัดนี้ดวงจิตท่านได้รับการปัดเป่าชี้นำ คืนความร่มเย็นแก่ด่านซ้ายแล้วครับ",
      side: "left",
    },
    {
      speaker: "NPC",
      name: "พ่อใหญ่บุญส่ง (ผู้อาวุโสแห่งด่านซ้าย)",
      text: `ฝีมือเพลงดาบและการเต้นรำบูชาของเจ้าช่างล้ำเลิศ! สมราคากับดวงวิญญาณผู้สวมหน้ากาก "${selectedChar.name}" อันเลื่องชื่อ!`,
      side: "right",
    },
    {
      speaker: "PLAYER",
      name: selectedChar.name,
      text: "ข้าเพียงทำตามเจตนารมณ์บรรพชน เพื่อคุ้มครองวัดโพนชัยและสืบสานงานบุญหลวงผีตาโขนให้ดำเนินต่อไปอย่างรุ่งเรือง",
      side: "left",
    },
    {
      speaker: "NPC",
      name: "พ่อใหญ่บุญส่ง (ผู้อาวุโสแห่งด่านซ้าย)",
      text: "บุญคุณของเจ้าในครั้งนี้จะถูกบันทึกจารึกไว้คู่กับประวัติศาสตร์องค์เจดีย์พระธาตุศรีสองรักสืบชั่วลูกสืบชั่วหลาน!",
      side: "right",
    },
    {
      speaker: "PLAYER",
      name: selectedChar.name,
      text: "จากนี้ไป ขอให้เสียงหัวเราะและรอยยิ้มของชาวบ้านด่านซ้ายกลับคืนมาเต้นรำเฉลิมฉลองเทศกาลอย่างรื่นเริงใจเสมอนะครับ",
      side: "left",
    },
    {
      speaker: "NPC",
      name: "พ่อใหญ่บุญส่ง (ผู้อาวุโสแห่งด่านซ้าย)",
      text: "ข้าจะป่าวประกาศให้เด็กๆ นำกริ่งแคนและดนตรีกลองยาวมาแห่ฉลองชัยชนะของยอดวีรบุรุษหน้ากากผีตาโขนผู้ยิ่งใหญ่!",
      side: "right",
    },
    {
      speaker: "NPC",
      name: "พ่อใหญ่บุญส่ง (ผู้อาวุโสแห่งด่านซ้าย)",
      text: "ในนามชาวบ้านด่านซ้ายทั้งปวง... ขออัญเชิญบารมีพระธาตุศรีสองรักปกป้องคุ้มภัยและประทานความผาสุกรุ่งเรืองแก่เจ้าตลอดไป!",
      side: "right",
    },
  ];

  // NPC Walk-in Animation Effect
  useEffect(() => {
    let animationFrame: number;
    const startTime = Date.now();
    const duration = 2500; // 2.5 seconds walking in

    const animateWalk = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // Lerp from 120% to 65% width position
      const currentX = 120 - progress * (120 - 65);
      setNpcX(currentX);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animateWalk);
      } else {
        setIsNpcWalking(false);
        setDialogueStarted(true);
      }
    };

    animationFrame = requestAnimationFrame(animateWalk);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  // Sprite frames timers
  useEffect(() => {
    const playerInterval = setInterval(() => {
      setPlayerFrame((prev) => (prev + 1) % 4);
    }, 180);

    const npcInterval = setInterval(() => {
      setNpcFrame((prev) => (prev + 1) % 4);
    }, 150);

    return () => {
      clearInterval(playerInterval);
      clearInterval(npcInterval);
    };
  }, []);

  // Typewriter effect logic
  useEffect(() => {
    if (!dialogueStarted || showFinishScreen) return;

    if (typewriterTimerRef.current) {
      clearInterval(typewriterTimerRef.current);
    }

    const fullText = DIALOGUE_LINES[activeLineIndex].text;
    setTypedText("");
    setIsTyping(true);

    let charIndex = 0;
    typewriterTimerRef.current = setInterval(() => {
      setTypedText((prev) => prev + fullText.charAt(charIndex));
      charIndex++;
      if (charIndex >= fullText.length) {
        if (typewriterTimerRef.current) clearInterval(typewriterTimerRef.current);
        setIsTyping(false);
      }
    }, 35); // speed of typing

    return () => {
      if (typewriterTimerRef.current) clearInterval(typewriterTimerRef.current);
    };
  }, [activeLineIndex, dialogueStarted, showFinishScreen]);

  // Handle click or Space key to advance dialogue
  const handleAdvance = () => {
    if (isTyping) {
      // Skip typing effect and show full line directly
      if (typewriterTimerRef.current) clearInterval(typewriterTimerRef.current);
      setTypedText(DIALOGUE_LINES[activeLineIndex].text);
      setIsTyping(false);
      audio.playClick();
      return;
    }

    audio.playClick();

    if (activeLineIndex < DIALOGUE_LINES.length - 1) {
      setActiveLineIndex((prev) => prev + 1);
    } else {
      // End dialogue, proceed to Finish Screen
      audio.playLevelUp();
      setShowFinishScreen(true);
    }
  };

  // Keyboard Space listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showFinishScreen) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        handleAdvance();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLineIndex, isTyping, dialogueStarted, showFinishScreen]);

  const activeLine = DIALOGUE_LINES[activeLineIndex];

  // Submit high score helper
  const handleSubmitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    saveHighScore(playerName.trim());
  };

  return (
    <div className="absolute inset-0 bg-zinc-950 flex flex-col justify-between overflow-hidden font-sans p-4 select-none">
      
      {/* Background with stylized Phra That Pagoda Silhouette & starry environment */}
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-slate-900 to-amber-950/20 opacity-90 pointer-events-none">
        {/* Star lights */}
        <div className="absolute top-12 left-1/4 w-1 h-1 bg-white rounded-full animate-ping" />
        <div className="absolute top-8 right-1/3 w-1.5 h-1.5 bg-yellow-200 rounded-full animate-pulse" />
        <div className="absolute top-20 right-1/4 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDelay: "1s" }} />
        <div className="absolute top-32 left-1/3 w-1.5 h-1.5 bg-amber-300 rounded-full animate-pulse" style={{ animationDelay: "0.5s" }} />
        
        {/* Full Moon */}
        <div className="absolute top-8 left-8 w-24 h-24 bg-yellow-100/10 rounded-full blur-xl animate-pulse" />
        <div className="absolute top-12 left-12 w-16 h-16 bg-yellow-50/25 rounded-full border border-yellow-200/20" />

        {/* Temple Pagoda Graphic in Center-Back */}
        <div className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 w-48 h-64 opacity-20 flex flex-col items-center justify-end">
          <Landmark className="w-40 h-40 text-amber-500 animate-pulse" />
          <div className="w-56 h-3 bg-gradient-to-r from-transparent via-amber-500 to-transparent rounded-full mt-4" />
        </div>
      </div>

      {/* Main Content Area */}
      {!showFinishScreen ? (
        <>
          {/* TOP HEADER */}
          <div className="relative z-10 text-center pt-2">
            <span className="bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-kanit">
              📜 ฉากพบคู่สนทนาท้ายตำนาน (RPG Ending Stage)
            </span>
          </div>

          {/* STAGE & CHARACTERS (Left & Right Stand) */}
          <div className="relative flex-1 w-full max-w-4xl mx-auto flex items-end justify-between px-6 md:px-12 pb-32">
            
            {/* Left: Player Character */}
            <div 
              className={`relative flex flex-col items-center transition-all duration-300 ${
                dialogueStarted && activeLine.side === "left" 
                  ? "scale-110 brightness-110 opacity-100 filter drop-shadow-[0_0_15px_rgba(251,191,36,0.3)]" 
                  : "scale-95 brightness-75 opacity-60"
              }`}
              style={{ width: "160px" }}
            >
              {/* Background Aura */}
              <div 
                className="absolute inset-0 rounded-full blur-2xl opacity-20 animate-pulse" 
                style={{ backgroundColor: selectedChar.color }} 
              />
              
              {/* Player Sprite Sheet 2D Render */}
              <div 
                className="w-32 h-32 md:w-36 md:h-36 bg-no-repeat cursor-pointer transform -scale-x-100"
                style={{
                  backgroundImage: `url("https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png")`,
                  backgroundSize: "400% 400%",
                  backgroundPosition: `${playerFrame * 33.333}% ${0 * 33.333}%`, // Row 0 is Idle
                  imageRendering: "pixelated",
                }}
              />

              {/* Player Name Card */}
              <div className="mt-2 bg-zinc-950/90 border border-zinc-800 rounded-lg px-2.5 py-1 text-center shadow-md">
                <span className="text-xs font-black font-kanit" style={{ color: selectedChar.color }}>
                  {selectedChar.name}
                </span>
                <span className="block text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  ผู้สวมหน้ากากบูชา
                </span>
              </div>
            </div>

            {/* Right: NPC Character */}
            <div 
              className={`relative flex flex-col items-center transition-all duration-300`}
              style={{ 
                position: "absolute",
                left: `${npcX}%`, 
                transform: "translateX(-50%)",
                width: "160px",
                bottom: "128px",
                zIndex: 20,
                filter: dialogueStarted && activeLine.side === "right" 
                  ? "drop-shadow(0 0 15px rgba(34,211,238,0.25)) opacity(1) scale(1.1) brightness(1.1)" 
                  : "opacity(0.6) scale(0.95) brightness(0.75)"
              }}
            >
              {/* Blue Glow aura for the wise elder */}
              <div className="absolute inset-0 rounded-full blur-2xl opacity-20 bg-cyan-500 animate-pulse" />

              {/* NPC Sprite Sheet 2D Render */}
              <div 
                className="w-32 h-32 md:w-36 md:h-36 bg-no-repeat"
                style={{
                  backgroundImage: `url("https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png")`,
                  backgroundSize: "400% 200%",
                  // Row 0 = Walking, Row 1 = Idle/Talking
                  backgroundPosition: `${npcFrame * 33.333}% ${isNpcWalking ? 0 : 100}%`,
                  imageRendering: "pixelated",
                }}
              />

              {/* NPC Name Card */}
              <div className="mt-2 bg-zinc-950/90 border border-zinc-800 rounded-lg px-2.5 py-1 text-center shadow-md">
                <span className="text-xs font-black font-kanit text-cyan-400">
                  พ่อใหญ่บุญส่ง
                </span>
                <span className="block text-[8px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  ผู้อาวุโสอำเภอด่านซ้าย
                </span>
              </div>
            </div>

          </div>

          {/* RETRO RPG DIALOGUE BOX (Bottom Position) */}
          <div className="relative z-30 w-full max-w-2xl mx-auto mb-4">
            <AnimatePresence mode="wait">
              {!dialogueStarted ? (
                <div className="text-center text-xs text-zinc-500 animate-pulse font-medium bg-zinc-950/50 p-3 rounded-xl border border-zinc-900/50">
                  ⏳ ผู้อาวุโสกำลังเดินเข้ามาทักทายคุณ...
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="relative w-full bg-zinc-950/95 border-2 border-amber-500/40 rounded-xl p-4 md:p-5 shadow-2xl shadow-black cursor-pointer select-none"
                  onClick={handleAdvance}
                >
                  {/* Speaker Label Tag */}
                  <div 
                    className="absolute -top-3.5 left-5 px-3 py-0.5 rounded-md text-[10px] font-black font-kanit uppercase tracking-wider shadow-md border"
                    style={{
                      backgroundColor: activeLine.speaker === "PLAYER" ? selectedChar.accentColor : "#0e7490",
                      borderColor: activeLine.speaker === "PLAYER" ? selectedChar.color : "#22d3ee",
                      color: "#ffffff"
                    }}
                  >
                    💬 {activeLine.name}
                  </div>

                  {/* Dialogue Text Content with custom design */}
                  <div className="min-h-[50px] text-xs md:text-sm leading-relaxed text-zinc-100 font-sans mt-1">
                    {typedText}
                    {isTyping && <span className="inline-block w-2 h-4 bg-amber-400 ml-1 animate-pulse" />}
                  </div>

                  {/* Skip and Progress indicators */}
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-zinc-900 text-[10px] text-zinc-500 font-semibold">
                    <span className="font-kanit">
                      ประโยคที่ {activeLineIndex + 1} / {DIALOGUE_LINES.length}
                    </span>
                    <span className="flex items-center gap-1 text-amber-500 font-kanit animate-pulse">
                      คลิกเพื่อเล่นต่อ (กด Space) <span className="text-xs">▶</span>
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      ) : (
        /* FINAL "FINISH" / VICTORY OVERVIEW SCREEN */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-30 max-w-md w-full mx-auto my-auto space-y-4 bg-zinc-950 border-2 border-amber-500/50 p-6 md:p-8 rounded-2xl shadow-2xl shadow-amber-500/10 text-center"
        >
          <div className="text-5xl animate-bounce">🏆</div>
          
          <div className="space-y-1">
            <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 font-kanit">
              Finish!
            </h3>
            <p className="text-xs text-zinc-400 font-medium">
              คุณได้พิชิตตำนานหน้ากากสีชาดด่านซ้ายอย่างสมบูรณ์แบบแล้ว!
            </p>
          </div>

          {/* Stats summary card */}
          <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-850 flex justify-around text-center">
            <div>
              <span className="block text-[10px] text-zinc-500 font-semibold font-kanit">คะแนนรวมทั้งสิ้น</span>
              <span className="text-2xl font-black font-mono text-amber-400">{score}</span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500 font-semibold font-kanit">หน้ากากผู้พิชิต</span>
              <span className="text-xs font-bold text-zinc-300 block mt-1" style={{ color: selectedChar.color }}>
                {selectedChar.name}
              </span>
            </div>
          </div>

          {/* Scoreboard saving form */}
          {!isScoreSaved ? (
            <form onSubmit={handleSubmitScore} className="space-y-2 text-left">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                📝 สลักชื่อลงแผ่นศิลาจารึกตำนานผู้กล้า:
              </label>
              <div className="flex gap-2">
                <input
                  id="ending-name-input"
                  type="text"
                  required
                  maxLength={16}
                  placeholder="พิมพ์ชื่อของคุณ..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 font-kanit"
                />
                <button
                  id="ending-save-btn"
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-md active:scale-95"
                >
                  <Award className="w-3.5 h-3.5" />
                  จารึกสถิติ
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 font-semibold">
              <CheckCircle className="w-4 h-4" />
              จารึกชื่อสำเร็จ! ข้อมูลของคุณถูกส่งลงตารางคะแนนสูงสุดแล้ว
            </div>
          )}

          {/* Retun to title menu button */}
          <div className="pt-2">
            <button
              id="ending-return-btn"
              onClick={onBackToMenu}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-black font-black py-3 rounded-xl text-sm transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-amber-950/50"
            >
              <Trophy className="w-4 h-4" />
              กลับหน้าเมนูหลัก (Return to Title)
            </button>
          </div>
        </motion.div>
      )}

    </div>
  );
}
