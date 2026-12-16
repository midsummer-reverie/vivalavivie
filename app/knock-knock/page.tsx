"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mali } from "next/font/google";
import "./style.css";

// ฟอนต์โหลดผ่าน next/font (ไม่ใช้ @import ใน CSS เพราะมักถูกตัดทิ้งตอน bundle)
const mali = Mali({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], display: "swap", variable: "--font-mali" });

const questions = [
  { en: "Knock, Knock!", th: "เสียงเคาะประตู", story: "เมื่อเคาะประตูครบสามครั้ง เสียงกระดิ่งด้านในพลันเงียบลง ก่อนมีซองจดหมายเล็ก ๆ สอดออกมาจากช่องใต้ประตู", prompt: "เหตุใดเจ้าจึงมาเยือนสถานที่แห่งนี้?", answers: ["เพราะอยากรู้ว่ามีอะไรซ่อนอยู่หลังประตู", "เพราะคิดว่าอาจมีใครบางคนกำลังรอคอยอยู่", "เพราะประตูบานนี้ทำให้นึกถึงเรื่องราวในวัยเด็ก", "เพราะอยากหลบความวุ่นวายของงานเทศกาลสักครู่", "เพราะหวังว่าจะได้พบกับสิ่งมหัศจรรย์ในคืนคริสต์มาส"] },
  { en: "A Gift for a Stranger", th: "ของขวัญแด่คนแปลกหน้า", story: "สิ้นเสียงกระดิ่งครั้งที่สอง กล่องไม้ใบเล็กก็ปรากฏหน้าประตู ภายในมีของห้าชิ้นและกระดาษที่บอกให้เลือกหนึ่งชิ้นมอบแก่เจ้าของบ้าน", prompt: "หากต้องมอบของขวัญให้แก่ใครสักคนที่เจ้าไม่รู้จัก เจ้าจะเลือกสิ่งใด?", answers: ["กล่องดนตรีที่บรรเลงท่วงทำนองเก่าแก่", "ตะเกียงขนาดเล็กที่ไม่มีวันดับ", "ผ้าพันคอไหมพรมเนื้อนุ่ม", "เข็มทิศที่ไม่เคยชี้ไปทางทิศเหนือ", "ลูกแก้วใสที่มีเกล็ดหิมะลอยอยู่ภายใน"] },
  { en: "The Lost Little One", th: "เจ้าตัวน้อยที่หลงทาง", story: "ระหว่างรอคำตอบ สิ่งมีชีวิตตัวจิ๋วคล้ายก้อนสำลีสีขาวโผล่จากกองหิมะ มันเดินวนราวกับกำลังตามหาอะไรบางอย่าง แต่กลับถอยหนีเมื่อเจ้าเข้าใกล้", prompt: "เจ้าจะทำอย่างไรกับสิ่งมีชีวิตตัวน้อยตรงหน้า?", answers: ["นั่งลงใกล้ ๆ และรอให้มันเป็นฝ่ายเข้าหาเอง", "ลองสำรวจรอยเท้าเพื่อค้นหาว่ามันมาจากที่ใด", "หาสิ่งของมาล่อหรือชักชวนให้มันเล่นด้วย", "หยิบของกินหรือสิ่งที่ให้ความอบอุ่นมาวางไว้ให้", "พยายามพูดคุยและบอกเล่าเรื่องราวให้มันฟัง"] },
  { en: "What Remains of Yesterday", th: "สิ่งที่หลงเหลือจากวันวาน", story: "เมื่อลองมองประตูอีกครั้ง กระจกบานเล็กปรากฏตรงลูกบิดรูปดาว ภาพสะท้อนคือเหตุการณ์ตลอดหนึ่งปีที่ผ่านมา และมีตัวอักษรสีทองค่อย ๆ ปรากฏขึ้น", prompt: "หากเก็บรักษาสิ่งหนึ่งจากปีที่ผ่านมาเอาไว้ได้ตลอดไป เจ้าจะเลือกสิ่งใด?", answers: ["ความฝันที่ยังไม่มีโอกาสทำให้สำเร็จ", "ช่วงเวลาแสนธรรมดาที่ทำให้รู้สึกสบายใจ", "ความทรงจำที่ไม่อาจย้อนกลับไปได้อีก", "ประสบการณ์ที่ทำให้ตนเองได้เติบโต", "สายสัมพันธ์ระหว่างตนเองกับใครบางคน"] },
  { en: "One Last Wish", th: "คำอธิษฐานสุดท้าย", story: "แสงเริ่มลอดจากรอยต่อของประตู หิมะรอบกายลอยขึ้นราวละอองดาว ก่อนมีเสียงเล็ก ๆ ดังมาจากอีกฟากหนึ่ง", prompt: "ก่อนที่ประตูจะเปิด หากขอพรให้ตนเองได้หนึ่งประการในปีถัดไป เจ้าจะปรารถนาสิ่งใด?", answers: ["ขอให้มีความกล้าที่จะก้าวออกไปพบกับสิ่งใหม่", "ขอให้สิ่งที่มีความหมายไม่ถูกลืมเลือน", "ขอให้ความปรารถนาที่ยังไม่เป็นจริงมีโอกาสผลิบาน", "ขอให้ได้ใช้ชีวิตอย่างสงบและเป็นตัวของตัวเอง", "ขอให้ได้อยู่เคียงข้างผู้คนที่มีความสำคัญ"] },
];
const mapping = [["Wander", "Hearth", "Reverie", "Still", "Wish"], ["Reverie", "Wish", "Hearth", "Wander", "Still"], ["Still", "Wander", "Wish", "Hearth", "Reverie"], ["Wish", "Still", "Reverie", "Wander", "Hearth"], ["Wander", "Reverie", "Wish", "Still", "Hearth"]];
const results: Record<string, { th: string; icon: string; image: string; color: string; copy: string }> = {
  Wander: { th: "ภูตนักเดินทางช่างสงสัย · Curious Voyager", icon: "🧭", image: "https://iili.io/oA3aRJS.png", color: "#68754a", copy: "ภูตผู้รักการผจญภัยและการค้นพบสิ่งใหม่ มันจะพาเจ้าไปพบสิ่งที่ไม่เคยสังเกตเห็น และคอยนำทางเมื่อมีของชิ้นสำคัญหายไป" },
  Hearth: { th: "ภูตโอบกอดแสนอบอุ่น · Sunny Hugger", icon: "🕯️", image: "https://iili.io/oA3Yel2.png", color: "#a94f3a", copy: "ภูตที่ถูกดึงดูดด้วยสายสัมพันธ์และความอ่อนโยน ชอบอยู่ใกล้เจ้าของ พร้อมมอบไออุ่นในวันที่เหน็บหนาว" },
  Reverie: { th: "ภูตนักเล่าเรื่องชวนฝัน · Dreamy Chronicler", icon: "🌙", image: "https://iili.io/oA3aSgp.png", color: "#89618a", copy: "ภูตผู้ชื่นชอบเรื่องเล่าและสิ่งของเก่าแก่ มักเก็บของชิ้นเล็กที่มีความหมาย และช่วยบันทึกภาพหรือเสียงแห่งความทรงจำ" },
  Still: { th: "ภูตดวงใจแสนสงบ · Peaceful Soul", icon: "❄️", image: "https://iili.io/oA3caYN.png", color: "#687d91", copy: "ภูตผู้รักความเงียบสงบ ไม่เรียกร้องความสนใจ แต่จะอยู่ใกล้ ๆ ในวันที่เจ้าต้องการพักผ่อน พร้อมสร้างบรรยากาศผ่อนคลาย" },
  Wish: { th: "ภูตดาวเฝ้าคำอธิษฐาน · Wishing Stargazer", icon: "⭐", image: "https://iili.io/oA3cUCb.png", color: "#ad8144", copy: "ภูตที่ถือกำเนิดจากความปรารถนาและเชื่อในความเป็นไปได้ มันจะเฝ้ามองและส่งแสงให้เจ้าในระหว่างพยายามทำความฝันให้เป็นจริง" },
};

const order = ["Hearth", "Wander", "Reverie", "Still", "Wish"];

export default function KnockKnockPage() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [resolvedWinner, setResolvedWinner] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [nameError, setNameError] = useState("");
  const [isCheckingName, setIsCheckingName] = useState(false);
  const [isSavingResult, setIsSavingResult] = useState(false);
  const totals = useMemo(() => {
    const score: Record<string, number> = { Wander: 0, Hearth: 0, Reverie: 0, Still: 0, Wish: 0 };
    answers.forEach((answer, i) => { if (answer >= 0) score[mapping[i][answer]] += 1; });
    return score;
  }, [answers]);
  const winner = resolvedWinner ?? Object.keys(totals).sort((a, b) => totals[b] - totals[a])[0];
  const choose = (i: number) => { const next = [...answers]; next[step] = i; setAnswers(next); };
  const beginQuiz = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = displayName.trim().replace(/\s+/g, " ");
    if (!cleanName) { setNameError("กรุณากรอก Display Name ก่อนเริ่มตอบ"); return; }
    setIsCheckingName(true);
    setNameError("");
    try {
      const response = await fetch("/api/knock-knock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", displayName: cleanName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ตรวจสอบชื่อไม่สำเร็จ");
      if (!data.available) {
        setNameError("Display Name นี้เคยทำแบบทดสอบแล้ว ลองใช้ชื่ออื่นนะ");
        return;
      }
      setDisplayName(cleanName);
      setStep(answers.length === 5 && answers.every((answer) => answer >= 0) ? 4 : 0);
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "ตรวจสอบชื่อไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsCheckingName(false);
    }
  };

  const saveResult = async () => {
    setIsSavingResult(true);
    setNameError("");
    try {
      const response = await fetch("/api/knock-knock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", displayName, scores: totals }),
      });
      const data = await response.json();
      if (response.status === 409) {
        setNameError(data.error || "Display Name นี้มีผู้ใช้แล้ว กรุณาเลือกชื่ออื่น");
        setStep(-1);
        return;
      }
      if (!response.ok) throw new Error(data.error || "บันทึกผลไม่สำเร็จ");
      setResolvedWinner(data.participant.fairy);
      setShowResult(true);
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "บันทึกผลไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsSavingResult(false);
    }
  };

  const finish = () => { setAnswers([]); setStep(-1); setShowResult(false); setResolvedWinner(null); setDisplayName(""); setNameError(""); };

  const avatar = showResult ? results[winner].image : results[order[Math.max(step, 0) % 5]].image;
  const title = showResult ? "The Door Opens" : step < 0 ? "Knock, Knock!" : questions[step].en;
  const sub = showResult ? "ประตูเปิดแล้ว… นี่คือภูตของเจ้า" : step < 0 ? "ตอบห้าคำถาม แล้วดูว่าภูตตนไหนรอเจ้าอยู่" : `บทที่ ${step + 1} จาก 5`;

  return <main className={`kk-page ${mali.variable}`}>
    <header className="kk-top"><Link href="/" className="kk-back">← กลับสู่หน้าหลัก</Link><Link href="/knock-knock/roster" className="kk-roster-link">ดูรายชื่อผู้ร่วมทดสอบ</Link><span className="kk-season">WINTER TALE · 2026</span></header>

    <div className="kk-stage">
      <div className="kk-awning" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
      <div className="kk-plaque">
        <Image className="kk-logo" src="https://iili.io/oA35izb.png" alt="Knock, Knock, Who’s There?" width={900} height={450} unoptimized priority draggable={false} />
        <small>✿ a little winter personality test ✿</small>
      </div>

      <div className="kk-panel">
        <div className="kk-banner">
          <div>
            <h1 className="kk-visually-hidden">Knock, Knock, Who’s There?</h1>
            <div className="kk-banner-title" key={title}>❴ {title} ❵</div>
            <p key={sub}>{sub}</p>
          </div>
          <div className="kk-avatar"><Image key={avatar} src={avatar} alt="" width={140} height={140} unoptimized draggable={false} /></div>
        </div>

        <div className="kk-grid">
          <aside className="kk-side">
            <div className="kk-frame"><Image className="kk-house" src="https://iili.io/oA37K1p.png" alt="บ้านคริสต์มาสกลางหิมะ" width={560} height={440} unoptimized draggable={false} /></div>
            <div className="kk-frame kk-gallery">{order.map((k) => <figure key={k} className={showResult && winner === k ? "on" : ""}><Image src={results[k].image} alt={results[k].th} width={80} height={100} unoptimized draggable={false} /></figure>)}</div>
          </aside>

          <section className="kk-main" aria-live="polite">
            {!showResult ? (step < 0 ? <div className="kk-scene" key="intro">
              <div className="kk-head"><span className="kk-badge">✦</span><h2>เสียงเคาะนั้น…เป็นของเจ้า</h2></div>
              <div className="kk-bubble">ก่อนจะเริ่มตอบคำถาม ฝากชื่อที่อยากให้เพื่อน ๆ เห็นไว้กับเรา ชื่อนี้ใช้ร่วมกับผู้ทดสอบคนอื่นไม่ได้</div>
              <form className="kk-name-form" onSubmit={beginQuiz}>
                <label htmlFor="kk-display-name">Display Name</label>
                <input id="kk-display-name" name="displayName" value={displayName} maxLength={32} autoComplete="nickname" placeholder="ชื่อที่ใช้แสดง" onChange={(event) => { setDisplayName(event.target.value); setNameError(""); }} />
                {nameError && <p className="kk-error" role="alert">{nameError}</p>}
                <button className="kk-primary" type="submit" disabled={isCheckingName}>{isCheckingName ? "กำลังตรวจสอบชื่อ…" : answers.length === 5 && answers.every((answer) => answer >= 0) ? "ยืนยันชื่อและดูผล" : "ยืนยันชื่อและเริ่มตอบ →"}</button>
                <p className="kk-note">ชื่อยาวไม่เกิน 32 ตัวอักษร · ใช้ซ้ำไม่ได้</p>
              </form>
            </div> : <div className="kk-scene" key={step}>
              <div className="kk-progress"><i style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
              <div className="kk-head"><span className="kk-badge">{step + 1}</span><h2>{questions[step].th}</h2></div>
              <div className="kk-bubble">{questions[step].story}</div>
              <h3 className="kk-prompt">“{questions[step].prompt}”</h3>
              <div className="kk-options">{questions[step].answers.map((answer, i) => <button key={answer} className={`kk-option ${answers[step] === i ? "selected" : ""}`} onClick={() => choose(i)}><span>{String.fromCharCode(65 + i)}</span><em>{answer}</em></button>)}</div>
              {nameError && <p className="kk-error" role="alert">{nameError}</p>}
              <div className="kk-controls"><button className="kk-previous" onClick={() => setStep(step - 1)}>← ก่อนหน้า</button><button className="kk-primary" disabled={answers[step] === undefined || isSavingResult} onClick={() => step === 4 ? void saveResult() : setStep(step + 1)}>{isSavingResult ? "กำลังบันทึก…" : step === 4 ? "เปิดผลลัพธ์" : "ถัดไป"} →</button></div>
            </div>) : <div className="kk-scene" key="result">
              <div className="kk-head"><span className="kk-badge">★</span><h2>{winner}</h2></div>
              <div className="kk-result-art"><Image src={results[winner].image} alt={results[winner].th} width={300} height={380} unoptimized draggable={false} /></div>
              <h3 className="kk-result-name" style={{ color: results[winner].color }}>{results[winner].icon} {results[winner].th}</h3>
              <div className="kk-bubble">{results[winner].copy}</div>
              <div className="kk-score">{Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([name, count]) => <span key={name}>{name}<b>{count}</b></span>)}</div>
              <button className="kk-primary" onClick={finish}>เริ่มอีกครั้ง ↻</button>
            </div>}
          </section>
        </div>
      </div>
    </div>
  </main>;
}
