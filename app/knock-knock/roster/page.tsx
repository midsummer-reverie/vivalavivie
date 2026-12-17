"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mali } from "next/font/google";
import "../style.css";

const mali = Mali({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], display: "swap", variable: "--font-mali" });
const eggImage = "https://iili.io/oACGJ7n.png";

const fairyInfo: Record<string, { name: string; image: string; icon: string }> = {
  Hearth: { name: "ภูตโอบกอดแสนอบอุ่น · Sunny Hugger", image: "https://iili.io/oA3Yel2.png", icon: "🔔" },
  Wander: { name: "ภูตนักเดินทางช่างสงสัย · Curious Voyager", image: "https://iili.io/oA3aRJS.png", icon: "🧭" },
  Reverie: { name: "ภูตนักเล่าเรื่องชวนฝัน · Dreamy Chronicler", image: "https://iili.io/oA3aSgp.png", icon: "🎼" },
  Still: { name: "ภูตดวงใจแสนสงบ · Peaceful Soul", image: "https://iili.io/oA3caYN.png", icon: "❄️" },
  Wish: { name: "ภูตดาวเฝ้าคำอธิษฐาน · Wishing Stargazer", image: "https://iili.io/oA3cUCb.png", icon: "⭐" },
};

type Participant = { id: string; displayName: string; fairy: string; createdAt: string; completedMissions?: number[]; questionLinks?: string[]; eggLink?: string | null; missionLinks?: string[]; fairyLink?: string | null };

export default function KnockKnockRosterPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [linkParticipant, setLinkParticipant] = useState<Participant | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/knock-knock")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "โหลดรายชื่อไม่สำเร็จ");
        if (active) setParticipants(data.participants || []);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "โหลดรายชื่อไม่สำเร็จ");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const dateLabel = (date: string) => new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(new Date(date));

  return <main className={`kk-page ${mali.variable}`}>
    <header className="kk-top">
      <Link href="/knock-knock" className="kk-back">← กลับไปเคาะประตู</Link>
      <span className="kk-season">WINTER TALE · 2026</span>
    </header>

    <div className="kk-stage">
      <div className="kk-awning" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
      <div className="kk-plaque">
        <Image className="kk-logo" src="https://iili.io/oA35izb.png" alt="Knock, Knock, Who’s There?" width={900} height={450} unoptimized priority draggable={false} />
        <small>✿ the little guestbook ✿</small>
      </div>

      <div className="kk-panel">
        <div className="kk-banner">
          <div>
            <div className="kk-banner-title">❴ Fairy Guestbook ❵</div>
            <p>รายชื่อผู้มาเยือนและภูติที่ได้พบกัน</p>
          </div>
          <div className="kk-avatar"><span>✦</span></div>
        </div>
        <section className="kk-roster-panel">
          <div className="kk-roster-heading">
            <span className="kk-badge">✦</span>
            <div><h2>สมุดเยี่ยมหน้าประตู</h2><p>ผู้ร่วมทดสอบ {participants.length} คน</p></div>
          </div>
          {isLoading ? <div className="kk-roster-state">กำลังเปิดสมุดรายชื่อ…</div>
            : loadError ? <div className="kk-roster-state error" role="alert">{loadError}</div>
              : participants.length === 0 ? <div className="kk-roster-state">ยังไม่มีรายชื่อผู้มาเยือน<br />มาเคาะประตูแล้วเป็นคนแรกกันเถอะ</div>
                : <div className="kk-roster-list">{participants.map((participant) => {
                  const isHatched = (participant.completedMissions?.length || 0) >= 3;
                  const fairy = fairyInfo[participant.fairy] || fairyInfo.Wish;
                  return <article className="kk-roster-entry" key={participant.id}>
                    <div className="kk-roster-art"><Image src={isHatched ? fairy.image : eggImage} alt={isHatched ? fairy.name : "ไข่ภูต"} width={80} height={100} unoptimized draggable={false} /></div>
                    <div className="kk-roster-info"><h3>{participant.displayName}</h3><p>{isHatched ? `${fairy.icon} ${fairy.name}` : "🥚 ไข่ภูต · รอทำภารกิจให้ครบเพื่อฟัก"}</p></div>
                    <time className="kk-roster-date" dateTime={participant.createdAt}>{dateLabel(participant.createdAt)}</time>
                    <button className="kk-roster-links-button" type="button" onClick={() => setLinkParticipant(participant)}>ดูลิงก์</button>
                  </article>;
                })}</div>}
          <div className="kk-roster-actions"><Link href="/knock-knock" className="kk-primary">เริ่มทำแบบทดสอบ →</Link></div>
        </section>
      </div>
    </div>
    {linkParticipant && <div className="kk-links-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLinkParticipant(null); }}>
      <section className="kk-links-modal" role="dialog" aria-modal="true" aria-labelledby="kk-links-modal-title">
        <button className="kk-links-modal-close" type="button" aria-label="ปิด" onClick={() => setLinkParticipant(null)}>×</button>
        <span className="kk-badge">✦</span>
        <h2 id="kk-links-modal-title">ลิงก์ของ {linkParticipant.displayName}</h2>
        <div className="kk-links-modal-list">
          {Array.from({ length: 5 }, (_, index) => <LinkRow key={`q${index}`} label={`คำถาม ${String(index + 1).padStart(2, "0")}`} url={linkParticipant.questionLinks?.[index]} />)}
          <LinkRow label="ฉากไข่ปรากฏ" url={linkParticipant.eggLink} />
          {Array.from({ length: 3 }, (_, index) => <LinkRow key={`m${index}`} label={`ภารกิจ ${index + 1}`} url={linkParticipant.missionLinks?.[index]} />)}
          <LinkRow label="ฉากภูตปรากฏ" url={linkParticipant.fairyLink} />
        </div>
      </section>
    </div>}
  </main>;
}

function LinkRow({ label, url }: { label: string; url?: string | null }) {
  return <div className="kk-links-modal-row"><strong>{label}</strong>{url ? <a href={url} target="_blank" rel="noopener noreferrer">เปิดลิงก์ ↗</a> : <span>ยังไม่มีลิงก์</span>}</div>;
}
