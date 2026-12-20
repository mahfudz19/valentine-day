"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ButtonBigger from "./model/button-bigger";
import MovingButton from "./model/moving-button";
import LoveLetter from "./model/love-letter";
import IgPoll from "./model/ig-poll";
import TinderMatch from "./model/tinder-match";
import SpotifyPlayer from "./model/spotify-player";
import ScratchCard from "./model/scratch-card";
import SlotMachine from "./model/slot-machine";
import HeartbeatMonitor from "./model/heartbeat-monitor";
import MessageDecoder from "./model/message-decoder";

type Mode = "valentine" | "birthday" | "apology";
const VALID_MODES: ReadonlySet<string> = new Set<Mode>([
  "valentine",
  "birthday",
  "apology",
]);

function ValentineContent() {
  const searchParams = useSearchParams();
  const doiName =
    searchParams.get("doi") || process.env.NEXT_PUBLIC_DOI_NAME || "";
  const rawMode = searchParams.get("mode") || "valentine";
  const mode: Mode = VALID_MODES.has(rawMode) ? (rawMode as Mode) : "valentine";
  const [modelIndex, setModelIndex] = useState<number | null>(null);

  // Ambil nama dari query parameter ?doi=, jika tidak ada pakai env

  // ponytail: semua mode masih pakai daftar model yang sama; pisahkan per mode jika komponen khusus birthday/apology sudah dibuat
  const models = [
    <ButtonBigger key="bigger" doiName={doiName} mode={mode} />,
    <MovingButton key="moving" doiName={doiName} mode={mode} />,
    <LoveLetter key="letter" doiName={doiName} mode={mode} />,
    <IgPoll key="igpoll" doiName={doiName} mode={mode} />,
    <TinderMatch key="tinder" doiName={doiName} mode={mode} />,
    <SpotifyPlayer key="spotify" doiName={doiName} mode={mode} />,
    <ScratchCard key="scratch" doiName={doiName} mode={mode} />,
    <SlotMachine key="slot" doiName={doiName} mode={mode} />,
    <HeartbeatMonitor key="heartbeat" doiName={doiName} mode={mode} />,
    <MessageDecoder key="decoder" doiName={doiName} mode={mode} />,
  ];

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const storageKey = `valentine_model_pool_${mode}`;
      let pool: number[] = [];

      try {
        const savedPool = sessionStorage.getItem(storageKey);
        if (savedPool) {
          pool = JSON.parse(savedPool);
        }
      } catch (e) {
        console.error("Failed to parse pool", e);
      }

      // Jika pool kosong atau panjangnya tidak sesuai dengan jumlah model saat ini, buat pool baru
      if (pool.length === 0 || Math.max(...pool) >= models.length) {
        // Buat array index [0, 1, 2, 3, 4]
        pool = Array.from({ length: models.length }, (_, i) => i);
        // Shuffle array tersebut
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
      }

      // Ambil index pertama dari pool (ini yang akan ditampilkan)
      const nextIndex = pool.shift()!;

      // Simpan sisa pool kembali ke session storage
      sessionStorage.setItem(storageKey, JSON.stringify(pool));
      setModelIndex(nextIndex);
    });
    return () => cancelAnimationFrame(frameId);
  }, [models.length, mode]);

  if (modelIndex === null) {
    return <div className="min-h-screen bg-pink-50" />;
  }

  return <main>{models[modelIndex]}</main>;
}

export default function Home() {
  // return (
  //   <HeartbeatMonitor
  //     doiName={
  //       useSearchParams().get("doi") || process.env.NEXT_PUBLIC_DOI_NAME || ""
  //     }
  //   />
  // );
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-pink-50 flex items-center justify-center">
          <div className="animate-pulse text-rose-400 font-medium">
            Memuat kejutan...
          </div>
        </div>
      }
    >
      <ValentineContent />
    </Suspense>
  );
}
