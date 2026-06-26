/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { GameState, GameSettings, Character } from "./types";
import MainMenu from "./components/MainMenu";
import OptionsMenu from "./components/OptionsMenu";
import HowToPlay from "./components/HowToPlay";
import HighScores from "./components/HighScores";
import GameCanvas from "./components/GameCanvas";
import { audio } from "./utils/audio";

const CHARACTERS: Character[] = [
  {
    id: "red",
    name: "หน้ากากแดงสุริยน",
    color: "#ef4444",
    accentColor: "#be123c",
    description: "หน้ากากดินเผาระบายสีชาดแดง แฝงจิตวิญญาณแห่งความอดทนและพละกำลังด่านซ้าย",
    ability: "พลังชีวิตเพิ่มพิเศษ (เริ่มต้นด้วย HP 4 ดวง)",
    maskType: "สายทนทาน (Tank)",
    speed: 4.5,
    jumpForce: -12.5,
  },
  {
    id: "blue",
    name: "หน้ากากครามน้ำอูน",
    color: "#3b82f6",
    accentColor: "#1d4ed8",
    description: "หน้ากากที่ถักทอจากเปลือกไม้ ด้ามมะพร้าวพ่นสีฟ้าครามดั่งแม่น้ำสายหลัก",
    ability: "เคลื่อนไหวรวดเร็ว (ความเร็ว +25% และพุ่งตัวไกลขึ้น)",
    maskType: "สายว่องไว (Speed)",
    speed: 5.625, // 4.5 * 1.25
    jumpForce: -12.5,
  },
  {
    id: "gold",
    name: "หน้ากากทองโกสีย์",
    color: "#fbbf24",
    accentColor: "#b45309",
    description: "หน้ากากลงรักปิดทองสลักลายโบราณ ได้รับพรศักดิ์สิทธิ์จากองค์พระธาตุศรีสองรัก",
    ability: "กระโดดสองจังหวะ (สามารถทำ Double Jump ในอากาศได้)",
    maskType: "สายเวหา (Double Jump)",
    speed: 4.5,
    jumpForce: -11.5,
  },
];

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: false,
  volume: 0.5,
  preset: "WASD",
  controls: {
    left: "KeyA",
    right: "KeyD",
    jump: "Space",
    action: "KeyJ",
  },
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>("MENU");
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [selectedCharacter, setSelectedCharacter] = useState<Character>(CHARACTERS[0]);

  // Load custom settings from localStorage on startup
  useEffect(() => {
    const saved = localStorage.getItem("dansai_game_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(parsed);
        audio.setEnabled(parsed.soundEnabled);
        audio.setVolume(parsed.volume);
      } catch (e) {
        console.error("Failed to parse game settings", e);
      }
    } else {
      localStorage.setItem("dansai_game_settings", JSON.stringify(DEFAULT_SETTINGS));
    }
  }, []);

  const handleSaveSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    localStorage.setItem("dansai_game_settings", JSON.stringify(newSettings));
  };

  const handleStartGame = (character: Character) => {
    setSelectedCharacter(character);
    setGameState("PLAYING");
  };

  const handleBackToMenu = () => {
    setGameState("MENU");
  };

  return (
    <main id="dansai-app-root" className="min-h-screen bg-black w-full text-white">
      {gameState === "MENU" && (
        <MainMenu
          onStartGame={handleStartGame}
          onNavigate={setGameState}
          characters={CHARACTERS}
        />
      )}

      {gameState === "OPTIONS" && (
        <OptionsMenu
          settings={settings}
          onSave={handleSaveSettings}
          onBack={handleBackToMenu}
        />
      )}

      {gameState === "HOW_TO_PLAY" && (
        <HowToPlay
          settings={settings}
          onBack={handleBackToMenu}
        />
      )}

      {gameState === "SCORES" && (
        <HighScores
          onBack={handleBackToMenu}
        />
      )}

      {gameState === "PLAYING" && (
        <GameCanvas
          selectedChar={selectedCharacter}
          settings={settings}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </main>
  );
}
