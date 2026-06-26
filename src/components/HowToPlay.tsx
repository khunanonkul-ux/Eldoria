/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { BookOpen, ArrowLeft, Shield, Sparkles, Heart } from "lucide-react";
import { GameSettings } from "../types";
import { audio } from "../utils/audio";

interface HowToPlayProps {
  settings: GameSettings;
  onBack: () => void;
}

export default function HowToPlay({ settings, onBack }: HowToPlayProps) {
  const getFriendlyKeyName = (code: string): string => {
    if (!code) return "ยังไม่ระบุ";
    if (code.startsWith("Key")) return code.replace("Key", "");
    if (code.startsWith("Arrow")) return code.replace("Arrow", "↑ ");
    if (code === "Space") return "SPACEBAR";
    return code;
  };

  return (
    <div id="how-to-play-container" className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans select-none relative overflow-hidden" style={{ backgroundImage: "radial-gradient(circle at 70% 30%, #1c1313 0%, #000000 70%)" }}>
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:30px_30px] opacity-20 pointer-events-none" />

      {/* Subtle red/warm glow */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-red-950/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-4xl relative z-10 flex flex-col gap-6 max-h-[95vh] overflow-y-auto pr-1"
      >
        {/* Header Block */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/10 pb-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-red-500 animate-pulse" />
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-wide font-kanit uppercase">
                วิธีการเล่น <span className="text-red-500">& ประวัติศาสตร์</span>
              </h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                เรื่องราวของประเพณีด่านซ้าย และคู่มือการผจญภัย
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
          
          {/* Card 1: ตำนานด่านซ้าย & เทศกาลผีตาโขน (col-span-6) */}
          <div className="col-span-1 md:col-span-6 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">CULTURAL HERITAGE</span>
                <span className="text-[10px] font-mono text-red-400">อ.ด่านซ้าย จ.เลย</span>
              </div>
              <h3 className="text-base font-bold text-red-500 font-kanit mb-3 flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-red-500" />
                ตำนานด่านซ้าย & เทศกาลผีตาโขน (Dan Sai & Phi Ta Khon)
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                อำเภอด่านซ้าย จังหวัดเลย มีประเพณีสุดยิ่งใหญ่และมีเอกลักษณ์ระดับโลก นั่นคือ{" "}
                <strong className="text-white font-semibold">"การละเล่นผีตาโขน"</strong> ซึ่งเป็นส่วนหนึ่งของงานบุญหลวง (งานบุญผะเหวดและบุญบั้งไฟ) เพื่อบูชาสิ่งศักดิ์สิทธิ์และขอฝนให้ตกต้องตามฤดูกาล หน้ากากผีตาโขนทำขึ้นอย่างประณีตจากโคนก้านมะพร้าวและหวดนึ่งข้าวเหนียว ระบายสีสันลวดลายงดงามและน่าเกรงขาม พร้อมห้อย "หมากกะแหล่ง" หรือกระดิ่งผูกคอควายเพื่อให้เกิดเสียงดังกรุ๊งกริ๊งยามเยื้องกราย
              </p>
              <p className="text-xs leading-relaxed text-zinc-400 mt-2">
                ในเกมนี้ คุณคือ <strong className="text-red-400">"น้องผีตาโขน"</strong> ที่ต้องออกเดินทางผ่านดินแดนศักดิ์สิทธิ์รอบๆ วัดโพนชัย และพระธาตุศรีสองรัก เพื่อรวบรวมเครื่องบูชาและขับไล่สิ่งชั่วร้ายกลับสู่ภพภูมิที่ถูกต้อง!
              </p>
            </div>
          </div>

          {/* Card 2: เป้าหมายการเล่น (col-span-3) */}
          <div className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">OBJECTIVE</span>
                <span className="text-[10px] font-mono text-zinc-400">เป้าหมายของเกม</span>
              </div>
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-3 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-red-500" />
                เป้าหมายการผจญภัย
              </h3>
              <ul className="text-xs space-y-2 text-zinc-300 list-disc list-inside">
                <li><span className="text-white font-medium">เดินทางไปถึงพระธาตุ:</span> วิ่งผ่านลานพิธีและขุนเขา 3 มิติ เพื่อไปสักการะเจดีย์ศรีสองรัก</li>
                <li><span className="text-white font-medium">เก็บเครื่องบูชา:</span> เก็บ <span className="text-red-400 font-bold">"กระติ๊บข้าว"</span> และ <span className="text-red-400 font-bold">"กระดิ่งหมากกะแหล่ง"</span> เพื่อบำรุงแต้มบุญ</li>
                <li><span className="text-white font-medium">ปัดเป่าภูตผี (กด P):</span> ปล่อยคลื่นโจมตีขับไล่ผีเร่ร่อนและทำลายขวากหนามเพื่อรับคะแนนพิเศษ</li>
                <li><span className="text-white font-medium">เต้นสร้างสกิล (กด O):</span> เต้นรำเพื่อสร้างวงแหวนเวทมนตร์ดูดกลืนไอเทมรอบตัวเข้าหาตัวท่าน!</li>
              </ul>
            </div>
          </div>

          {/* Card 3: ไอเทมวิเศษ (col-span-3) */}
          <div className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">ITEMS</span>
                <span className="text-[10px] font-mono text-zinc-400">ไอเทมศักดิ์สิทธิ์</span>
              </div>
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-3 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-red-500 animate-heartbeat" />
                ไอเทมพิเศษในทางผ่าน
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5">
                  <span className="text-2xl">🌾</span>
                  <span><strong className="text-white font-bold">กระติ๊บข้าวเหนียว:</strong> เพิ่มคะแนน +15 แต้ม</span>
                </div>
                <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5">
                  <span className="text-2xl">🔔</span>
                  <span><strong className="text-white font-bold">หมากกะแหล่ง (กระดิ่ง):</strong> เพิ่มคะแนน +60 แต้มทองคำ</span>
                </div>
                <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5">
                  <img
                    src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/item_a371ol.png"
                    alt="Red Mask Item"
                    className="w-6 h-6 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <span><strong className="text-white font-bold">หน้ากากแดงศักดิ์สิทธิ์:</strong> เก็บเพื่อฟื้นฟูพลังชีวิต/เติมพลัง (HP) 1 ดวง และได้รับ +50 คะแนน!</span>
                </div>
                <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5">
                  <span className="text-2xl">❤️</span>
                  <span><strong className="text-white font-bold">หัวใจด่านซ้าย:</strong> ฟื้นฟูพลังชีวิต (HP) 1 ดวง</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: ปุ่มบังคับในปัจจุบัน (col-span-6) */}
          <div className="col-span-1 md:col-span-6 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">KEYBOARD CONTROLS</span>
                <span className="text-[10px] font-mono text-red-400 font-bold">ปุ่มบังคับขณะนี้</span>
              </div>
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-4 text-center">
                ปุ่มควบคุมบนคีย์บอร์ด (Keyboard Controls)
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 text-center">
                  <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">เคลื่อนที่ 8 ทิศทาง</span>
                  <span className="text-xs font-extrabold text-red-400 font-mono mt-1 block">
                    W, A, S, D / ARROWS
                  </span>
                </div>
                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 text-center">
                  <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">ปัดเป่าภูตผี (ต่อย)</span>
                  <span className="text-lg font-extrabold text-red-400 font-mono mt-1 block">
                    P
                  </span>
                </div>
                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 text-center">
                  <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">เต้นสร้างสกิล (แม่เหล็ก)</span>
                  <span className="text-xs font-extrabold text-red-400 font-mono mt-1 block">
                    O
                  </span>
                </div>
                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 text-center">
                  <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">หยุดพักเกม (Pause)</span>
                  <span className="text-lg font-extrabold text-red-400 font-mono mt-1 block">
                    ESC
                  </span>
                </div>
                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 text-center">
                  <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">โหมดการเล่น</span>
                  <span className="text-xs font-extrabold text-emerald-400 mt-1 block">
                    3D PLAY
                  </span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500 text-center mt-4">
              *หากท่านเล่นผ่านอุปกรณ์มือถือ/แท็บเล็ต จะมีปุ่มเสมือนจริงแสดงผลบนหน้าจอให้บังคับได้อย่างง่ายดาย!
            </p>
          </div>

        </div>

        {/* Back Button */}
        <div className="mt-4 flex justify-center border-t border-white/10 pt-6">
          <button
            id="how-to-play-back-btn"
            onClick={() => {
              audio.playClick();
              onBack();
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white px-8 py-3.5 rounded-2xl font-bold text-sm transition-all transform hover:scale-[1.03] shadow-lg shadow-red-950/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            ย้อนกลับไปเมนูหลัก
          </button>
        </div>
      </motion.div>
    </div>
  );
}
