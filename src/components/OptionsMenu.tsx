/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX, Keyboard, ArrowLeft, RefreshCw, CheckCircle } from "lucide-react";
import { GameSettings, ControlKeys } from "../types";
import { audio } from "../utils/audio";

interface OptionsMenuProps {
  settings: GameSettings;
  onSave: (newSettings: GameSettings) => void;
  onBack: () => void;
}

export default function OptionsMenu({ settings, onSave, onBack }: OptionsMenuProps) {
  const [currentSettings, setCurrentSettings] = useState<GameSettings>({ ...settings });
  const [bindingKey, setBindingKey] = useState<keyof ControlKeys | null>(null);
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    // Save settings back when they change locally
    onSave(currentSettings);
  }, [currentSettings, onSave]);

  const selectPreset = (preset: "WASD" | "ARROWS") => {
    audio.playClick();
    const presets: Record<"WASD" | "ARROWS", ControlKeys> = {
      WASD: { left: "KeyA", right: "KeyD", jump: "Space", action: "KeyJ" },
      ARROWS: { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", action: "KeyZ" },
    };

    setCurrentSettings((prev) => ({
      ...prev,
      preset,
      controls: presets[preset],
    }));
    showToast(`ใช้ปุ่มควบคุมพรีเซ็ต: ${preset}`);
  };

  const showToast = (txt: string) => {
    setMessage(txt);
    setTimeout(() => {
      setMessage((current) => (current === txt ? "" : current));
    }, 2500);
  };

  // Listen to keydown event when rebinding custom controls
  useEffect(() => {
    if (!bindingKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      audio.playCollect();

      // Prevent using Escape as a game key (reserved for exiting/pausing)
      if (e.code === "Escape") {
        setBindingKey(null);
        showToast("ยกเลิกการตั้งค่าปุ่ม");
        return;
      }

      setCurrentSettings((prev) => {
        const updatedControls = { ...prev.controls, [bindingKey]: e.code };
        return {
          ...prev,
          preset: "CUSTOM",
          controls: updatedControls,
        };
      });

      showToast(`ตั้งค่า ${getControlLabel(bindingKey)} เป็นปุ่ม ${getFriendlyKeyName(e.code)}`);
      setBindingKey(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bindingKey]);

  const toggleSound = () => {
    audio.playClick();
    const newVal = !currentSettings.soundEnabled;
    audio.setEnabled(newVal);
    setCurrentSettings((prev) => ({ ...prev, soundEnabled: newVal }));
  };

  const toggleMusic = () => {
    audio.playClick();
    const newVal = !currentSettings.musicEnabled;
    setCurrentSettings((prev) => ({ ...prev, musicEnabled: newVal }));
    if (newVal) {
      audio.startMusic();
    } else {
      audio.stopMusic();
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    audio.setVolume(vol);
    setCurrentSettings((prev) => ({ ...prev, volume: vol }));
  };

  const getControlLabel = (key: keyof ControlKeys): string => {
    switch (key) {
      case "left":
        return "เดินซ้าย (Move Left)";
      case "right":
        return "เดินขวา (Move Right)";
      case "jump":
        return "กระโดด (Jump / Up)";
      case "action":
        return "พุ่งตัว / ปาข้าวเหนียว (Dash / Action)";
      default:
        return String(key);
    }
  };

  const getFriendlyKeyName = (code: string): string => {
    if (!code) return "ยังไม่ระบุ";
    if (code.startsWith("Key")) return code.replace("Key", "");
    if (code.startsWith("Arrow")) return code.replace("Arrow", "↑ ");
    if (code === "Space") return "SPACEBAR (เว้นวรรค)";
    if (code === "ControlLeft" || code === "ControlRight") return "CTRL";
    if (code === "ShiftLeft" || code === "ShiftRight") return "SHIFT";
    if (code === "AltLeft" || code === "AltRight") return "ALT";
    return code;
  };

  return (
    <div id="options-menu-container" className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans select-none relative overflow-hidden" style={{ backgroundImage: "radial-gradient(circle at 70% 30%, #1c1313 0%, #000000 70%)" }}>
      {/* Dynamic Background Grid Pattern */}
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
            <Keyboard className="w-8 h-8 text-red-500 animate-pulse" />
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-wide font-kanit uppercase">
                ปรับแต่งค่าการเล่น <span className="text-red-500">(Options)</span>
              </h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                ปรับแต่งระบบการบังคับและระดับเสียงการผจญภัย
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

        {/* Message Toast */}
        {message && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-500/10 border border-red-500/20 text-red-400 text-center py-2.5 rounded-2xl text-xs flex items-center justify-center gap-2 font-medium"
          >
            <CheckCircle className="w-4 h-4 text-red-400" />
            {message}
          </motion.div>
        )}

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          
          {/* Card 1: Presets (col-span-3) */}
          <div className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">Preset Profiles</span>
                <span className="text-[10px] font-mono text-red-400 bg-red-950/40 border border-red-500/10 px-2 py-0.5 rounded-full font-bold">
                  ACTIVE: {currentSettings.preset}
                </span>
              </div>
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-4">
                ชุดปุ่มควบคุมการเล่น (Presets)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  id="preset-wasd-btn"
                  onClick={() => selectPreset("WASD")}
                  className={`py-3.5 px-4 rounded-2xl border font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                    currentSettings.preset === "WASD"
                      ? "bg-red-600/10 border-red-600 text-red-400 shadow-md shadow-red-500/5"
                      : "bg-white/5 border-transparent text-zinc-400 hover:border-white/10 hover:text-zinc-200"
                  }`}
                >
                  <span className="text-sm font-extrabold font-kanit">WASD + J / Space</span>
                  <span className="text-[9px] opacity-60 font-medium">สไตล์คอมพิวเตอร์ยอดนิยม</span>
                </button>
                <button
                  id="preset-arrows-btn"
                  onClick={() => selectPreset("ARROWS")}
                  className={`py-3.5 px-4 rounded-2xl border font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                    currentSettings.preset === "ARROWS"
                      ? "bg-red-600/10 border-red-600 text-red-400 shadow-md shadow-red-500/5"
                      : "bg-white/5 border-transparent text-zinc-400 hover:border-white/10 hover:text-zinc-200"
                  }`}
                >
                  <span className="text-sm font-extrabold font-kanit">ปุ่มทิศทาง + Z / Space</span>
                  <span className="text-[9px] opacity-60 font-medium">สไตล์อาเขตคลาสสิก</span>
                </button>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500 mt-4 leading-relaxed">
              *เลือกพรีเซ็ตสำเร็จรูปเพื่อปรับเปลี่ยนปุ่มควบคุมทั้งหมดในคลิกเดียว
            </p>
          </div>

          {/* Card 2: Sounds and Audio meters (col-span-3) */}
          <div className="col-span-1 md:col-span-3 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">Audio Settings</span>
                <span className="text-[10px] font-mono text-zinc-400">ระดับเสียงปัจจุบัน</span>
              </div>
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-4">
                ระบบเสียง & ดนตรีประกอบ
              </h3>
              <div className="flex flex-col gap-3">
                {/* SFX & Music Toggles */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="toggle-sfx-btn"
                    onClick={toggleSound}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      currentSettings.soundEnabled
                        ? "bg-red-600/10 border-red-500/30 text-red-400"
                        : "bg-white/5 border-transparent text-zinc-500"
                    }`}
                  >
                    {currentSettings.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    SFX: {currentSettings.soundEnabled ? "เปิด" : "ปิด"}
                  </button>
                  <button
                    id="toggle-music-btn"
                    onClick={toggleMusic}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                      currentSettings.musicEnabled
                        ? "bg-red-600/10 border-red-500/30 text-red-400"
                        : "bg-white/5 border-transparent text-zinc-500"
                    }`}
                  >
                    {currentSettings.musicEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    ดนตรี: {currentSettings.musicEnabled ? "เปิด" : "ปิด"}
                  </button>
                </div>

                {/* Range Slider */}
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5 mt-1">
                  <span className="text-[10px] font-bold text-zinc-400 min-w-8">ความดัง</span>
                  <input
                    id="volume-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={currentSettings.volume}
                    onChange={handleVolumeChange}
                    className="w-full accent-red-600 cursor-pointer h-1 bg-zinc-800 rounded-lg"
                  />
                  <span className="text-xs font-mono text-red-400 font-bold min-w-8 text-right">
                    {Math.round(currentSettings.volume * 100)}%
                  </span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500 mt-4 leading-relaxed">
              *สามารถปิดเสียงเพื่อสมาธิที่แน่วแน่ หรือเพิ่มระดับเสียงเพื่อความตื่นเต้นเร้าใจยามเล่นเกม
            </p>
          </div>

          {/* Card 3: Custom Key Bindings (col-span-6) */}
          <div className="col-span-1 md:col-span-6 bg-white/5 border border-white/10 p-6 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">CUSTOM KEYBINDINGS</span>
                {currentSettings.preset === "CUSTOM" && (
                  <button
                    id="reset-to-wasd"
                    onClick={() => selectPreset("WASD")}
                    className="text-[10px] text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 font-bold"
                  >
                    <RefreshCw className="w-3 h-3" /> คืนค่าเริ่มต้น (WASD)
                  </button>
                )}
              </div>
              
              <h3 className="text-base font-bold text-zinc-200 font-kanit mb-2">
                ปุ่มควบคุมแบบกำหนดเอง (Custom Layout)
              </h3>
              
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                *หากต้องการเปลี่ยนปุ่มบังคับ ให้คลิกปุ่มการตั้งค่าที่ระบุด้านล่าง จากนั้นกดปุ่มใหม่บนคีย์บอร์ดที่คุณต้องการเลือกใช้แทนทันที
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {(Object.keys(currentSettings.controls) as Array<keyof ControlKeys>).map((controlKey) => {
                  const isBindingThis = bindingKey === controlKey;
                  return (
                    <div
                      key={controlKey}
                      id={`control-row-${controlKey}`}
                      className="flex flex-col justify-between bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/5 transition-all gap-2"
                    >
                      <span className="text-xs font-extrabold text-zinc-300 font-kanit">
                        {getControlLabel(controlKey)}
                      </span>
                      <button
                        id={`bind-btn-${controlKey}`}
                        onClick={() => {
                          audio.playClick();
                          setBindingKey(isBindingThis ? null : controlKey);
                        }}
                        className={`w-full py-2.5 rounded-xl text-xs font-black font-mono transition-all border ${
                          isBindingThis
                            ? "bg-red-600 border-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                            : "bg-white/5 hover:bg-white/10 border-white/5 text-red-400"
                        }`}
                      >
                        {isBindingThis ? "กรุณากดปุ่ม..." : getFriendlyKeyName(currentSettings.controls[controlKey])}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Actions */}
        <div className="mt-4 flex justify-center border-t border-white/10 pt-6">
          <button
            id="back-to-menu-btn"
            onClick={() => {
              audio.playClick();
              onBack();
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white px-8 py-3.5 rounded-2xl font-bold tracking-wider text-sm transition-all duration-200 transform hover:scale-[1.03] shadow-lg shadow-red-950/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            ยืนยันและกลับเมนูหลัก
          </button>
        </div>
      </motion.div>
    </div>
  );
}
