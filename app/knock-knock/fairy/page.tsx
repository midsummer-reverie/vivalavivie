"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mali } from "next/font/google";
import "../style.css";
import { makeForumReplyCode, type ForumCodeParticipant } from "../forum-code/forum-code-utils";

const mali = Mali({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], display: "swap", variable: "--font-mali" });

const fairyInfo: Record<string, { name: string; image: string; icon: string; copy: string }> = {
  Hearth: { name: "ภูตแห่งความอบอุ่น · Sunny Hugger", image: "https://iili.io/oA3Yel2.png", icon: "🕯️", copy: "ภูตที่ถูกดึงดูดด้วยสายสัมพันธ์และความอ่อนโยน ชอบอยู่ใกล้เจ้าของ พร้อมมอบไออุ่นในวันที่เหน็บหนาว" },
  Wander: { name: "ภูตแห่งการเดินทาง · Curious Voyager", image: "https://iili.io/oA3aRJS.png", icon: "🧭", copy: "ภูตผู้รักการผจญภัยและการค้นพบสิ่งใหม่ มันจะพาเจ้าไปพบสิ่งที่ไม่เคยสังเกตเห็น และคอยนำทางเมื่อมีของชิ้นสำคัญหายไป" },
  Reverie: { name: "ภูตแห่งความทรงจำ · Dreamy Chronicler", image: "https://iili.io/oA3aSgp.png", icon: "🌙", copy: "ภูตผู้ชื่นชอบเรื่องเล่าและสิ่งของเก่าแก่ มักเก็บของชิ้นเล็กที่มีความหมาย และช่วยบันทึกภาพหรือเสียงแห่งความทรงจำ" },
  Still: { name: "ภูตแห่งความสงบ · Peaceful Soul", image: "https://iili.io/oA3caYN.png", icon: "❄️", copy: "ภูตผู้รักความเงียบสงบ ไม่เรียกร้องความสนใจ แต่จะอยู่ใกล้ ๆ ในวันที่เจ้าต้องการพักผ่อน พร้อมสร้างบรรยากาศผ่อนคลาย" },
  Wish: { name: "ภูตแห่งคำอธิษฐาน · Wishing Stargazer", image: "https://iili.io/oA3cUCb.png", icon: "⭐", copy: "ภูตที่ถือกำเนิดจากความปรารถนาและเชื่อในความเป็นไปได้ มันจะเฝ้ามองและส่งแสงให้เจ้าในระหว่างพยายามทำความฝันให้เป็นจริง" },
};

type FairyParticipant = ForumCodeParticipant & { id: string };

export default function KnockKnockFairyPage() {
  const [participant, setParticipant] = useState<FairyParticipant | null>(null);
  const [message, setMessage] = useState("กำลังเปิดประตูให้ภูตของเจ้า…");
  const [fairyLink, setFairyLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [copiedForumCode, setCopiedForumCode] = useState(false);

  useEffect(() => {
    const participantId = window.localStorage.getItem("knock-knock-participant-id");
    if (!participantId) { setMessage("กลับไปทำภารกิจให้ครบทั้ง 3 ข้อก่อนนะ"); return; }
    let active = true;
    fetch(`/api/knock-knock?participantId=${encodeURIComponent(participantId)}&requireComplete=true`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "ยังเปิดดูภูตไม่ได้");
        if (active) { setParticipant(data.participant); setFairyLink(data.participant.fairyLink || ""); setMessage(""); }
      })
      .catch((error: unknown) => { if (active) setMessage(error instanceof Error ? error.message : "ยังเปิดดูภูตไม่ได้"); })
      .finally(() => { if (active && !participant) setMessage((current) => current === "กำลังเปิดประตูให้ภูตของเจ้า…" ? "ไม่พบข้อมูลผู้ร่วมทดสอบ" : current); });
    return () => { active = false; };
  }, []);

  const fairy = participant ? fairyInfo[participant.fairy] : null;

  async function saveFairyLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!participant) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/knock-knock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "stageLink", participantId: participant.id, stage: "fairy", url: fairyLink.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "บันทึกลิงก์ไม่สำเร็จ");
      setParticipant((current) => current ? { ...current, fairyLink: data.participant.fairyLink } : current);
    } catch (error) { setMessage(error instanceof Error ? error.message : "บันทึกลิงก์ไม่สำเร็จ"); }
    finally { setSaving(false); }
  }

  async function copyForumCode() {
    if (!participant) return;
    const code = makeForumReplyCode(participant);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        throw new Error("Clipboard API unavailable");
      }
      setCopiedForumCode(true);
      window.setTimeout(() => setCopiedForumCode(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      if (copied) {
        setCopiedForumCode(true);
        window.setTimeout(() => setCopiedForumCode(false), 1800);
      } else {
        setMessage("คัดลอกไม่สำเร็จ ลองอีกครั้งจากปุ่มนี้");
      }
    }
  }

  return <main className={`kk-page ${mali.variable}`}>
    <header className="kk-top"><Link href="/knock-knock" className="kk-back">← กลับไปที่ภารกิจ</Link><Link href="/knock-knock/roster" className="kk-roster-link">สมุดรายชื่อ</Link><span className="kk-season">WINTER TALE · 2026</span></header>
    <div className="kk-stage">
      <div className="kk-awning" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
      <div className="kk-plaque"><Image className="kk-logo" src="https://iili.io/oA35izb.png" alt="Knock, Knock, Who’s There?" width={900} height={450} unoptimized priority draggable={false} /><small>✿ a little winter surprise ✿</small></div>
      <div className="kk-panel">
        <div className="kk-banner"><div><div className="kk-banner-title">❴ The Egg Has Hatched ❵</div><p>ภารกิจสำเร็จแล้ว · ยินดีต้อนรับเพื่อนตัวน้อย</p></div><div className="kk-avatar"><span>✦</span></div></div>
        <section className="kk-fairy-page">
          {fairy && participant ? <>
            <div className="kk-fairy-reveal">
              <div className="kk-hatched-title">✧ ไข่ฟักแล้ว! ✧</div>
              <Image src={fairy.image} alt={fairy.name} width={400} height={520} unoptimized draggable={false} />
              <p className="kk-fairy-owner">{participant.displayName} ได้พบกับ</p>
              <h1>{fairy.icon} {fairy.name}</h1>
              <div className="kk-bubble">{fairy.copy}</div>
            </div>
            {participant.fairyLink ? <div className="kk-fairy-reaction-saved" role="status">บันทึกลิงก์รีแอคกับภูติแล้ว · <a href={participant.fairyLink} target="_blank" rel="noopener noreferrer">เปิดลิงก์ ↗</a><button className="kk-primary kk-fairy-copy-code" type="button" onClick={() => void copyForumCode()}>{copiedForumCode ? "คัดลอกฟอร์มแล้ว ✓" : "คัดลอกฟอร์มส่งกระทู้"}</button></div> : <form className="kk-stage-link-form kk-fairy-reaction-form" onSubmit={saveFairyLink}>
              <div className="kk-bubble">นี่คือภูติที่ได้พบแล้ว ✨ หากมีโรลเพลย์รีแอคกับภูตตัวนี้ วางลิงก์และกดบันทึกได้เลย</div>
              <label className="kk-link-label" htmlFor="fairy-roleplay-link">ลิงก์โรลเพลย์รีแอคกับภูติ <b>จำเป็น</b></label>
              <input className="kk-link-input" id="fairy-roleplay-link" type="url" required placeholder="https://…" value={fairyLink} onChange={(event) => setFairyLink(event.target.value)} />
              {message && <p className="kk-error" role="alert">{message}</p>}
              <button className="kk-primary" type="submit" disabled={saving || !/^https?:\/\/.+/.test(fairyLink.trim())}>{saving ? "กำลังบันทึก…" : "บันทึกลิงก์รีแอค"}</button>
            </form>}
          </> : <div className="kk-fairy-unavailable"><span>🥚</span><p>{message}</p><Link href="/knock-knock" className="kk-primary">กลับไปหน้าภารกิจ</Link></div>}
        </section>
      </div>
    </div>
  </main>;
}
