"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mali } from "next/font/google";
import "../style.css";
import { forumCssUrl, forumFairyInfo, makeForumReplyCode, type ForumCodeParticipant } from "./forum-code-utils";

const mali = Mali({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], display: "swap", variable: "--font-mali" });

type Participant = ForumCodeParticipant & { id: string };

export default function ForumCodePage() {
  const router = useRouter();
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadParticipant = async (id: string) => {
    const response = await fetch(`/api/knock-knock?participantId=${encodeURIComponent(id)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "โหลดข้อมูลลิงก์ไม่สำเร็จ");
    if (!data.participant.fairyLink) {
      router.replace("/knock-knock/fairy");
      return;
    }
    setParticipant(data.participant);
    setDisplayName(data.participant.displayName);
  };

  useEffect(() => {
    const id = window.localStorage.getItem("knock-knock-participant-id");
    if (!id) { setLoading(false); return; }
    loadParticipant(id).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "โหลดข้อมูลไม่สำเร็จ")).finally(() => setLoading(false));
  }, []);

  const code = useMemo(() => participant ? makeForumReplyCode(participant) : "", [participant]);

  const resumeParticipant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/knock-knock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resume", displayName: displayName.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ไม่พบ Display Name นี้");
      window.localStorage.setItem("knock-knock-participant-id", data.participant.id);
      if (!data.participant.fairyLink) {
        router.replace("/knock-knock/fairy");
        return;
      }
      setParticipant(data.participant);
      setDisplayName(data.participant.displayName);
    } catch (resumeError) { setError(resumeError instanceof Error ? resumeError.message : "ค้นหาข้อมูลไม่สำเร็จ"); }
    finally { setSubmitting(false); }
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError("คัดลอกอัตโนมัติไม่ได้ กรุณาคัดลอกข้อความจากกล่องโค้ด"); }
  };

  const fairy = participant ? forumFairyInfo[participant.fairy] || forumFairyInfo.Wish : null;

  return <main className={`kk-page ${mali.variable}`}>
    <header className="kk-top"><Link href="/knock-knock" className="kk-back">← กลับไปที่ Knock, Knock!</Link><Link href="/knock-knock/roster" className="kk-roster-link">สมุดรายชื่อ</Link><span className="kk-season">FORUM REPLY CODE</span></header>
    <div className="kk-stage">
      <div className="kk-awning" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
      <div className="kk-plaque"><Image className="kk-logo" src="https://iili.io/oA35izb.png" alt="Knock, Knock, Who’s There?" width={900} height={450} unoptimized priority draggable={false} /><small>✿ your little forum reply ✿</small></div>
      <div className="kk-panel kk-forum-code-page">
        <div className="kk-banner"><div><div className="kk-banner-title">❴ โค้ดตอบกระทู้ ❵</div><p>รวมลิงก์โรลเพลย์ที่ส่งไว้ในแบบทดสอบและภารกิจ</p></div><div className="kk-avatar"><span>{fairy ? "✦" : "♡"}</span></div></div>
        <section className="kk-forum-code-content">
          {loading ? <p className="kk-roster-state">กำลังรวบรวมลิงก์ของคุณ…</p> : participant ? <>
            <div className="kk-forum-code-intro"><strong>{participant.displayName}</strong>{fairy && <span className={`kk-forum-fairy kk-forum-fairy--${fairy.theme}`}>{fairy.name}</span>}<p>โค้ดนี้เชื่อมกับไฟล์ CSS กิจกรรมให้แล้ว คัดลอกไปวางในกระทู้ได้เลย</p></div>
            <div className="kk-forum-css-note">Stylesheet: <a href={forumCssUrl} target="_blank" rel="noopener noreferrer">knockknock-form.css</a></div>
            <div className="kk-forum-code-heading"><h2>โค้ด HTML</h2><button className="kk-primary" type="button" onClick={() => void copyCode()}>{copied ? "คัดลอกแล้ว ✓" : "คัดลอกโค้ด"}</button></div>
            <textarea className="kk-forum-code-output" aria-label="โค้ดตอบกระทู้" readOnly value={code} onFocus={(event) => event.currentTarget.select()} />
            {error && <p className="kk-error" role="alert">{error}</p>}
          </> : <>
            <p className="kk-bubble">กรอก Display Name ที่ใช้ทำแบบทดสอบ เพื่อดึงลิงก์ที่ตอบไว้ก่อนหน้านี้</p>
            <form className="kk-stage-link-form" onSubmit={resumeParticipant}>
              <label className="kk-link-label" htmlFor="forum-display-name">Display Name</label>
              <input className="kk-link-input" id="forum-display-name" value={displayName} maxLength={32} onChange={(event) => setDisplayName(event.target.value)} required />
              {error && <p className="kk-error" role="alert">{error}</p>}
              <button className="kk-primary" type="submit" disabled={submitting}>{submitting ? "กำลังค้นหา…" : "รวบรวมลิงก์ →"}</button>
            </form>
          </>}
        </section>
      </div>
    </div>
  </main>;
}
