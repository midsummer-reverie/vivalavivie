"use client";

import { useEffect, useMemo, useRef, useState, type ClipboardEvent as ReactClipboardEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
const eggImage = "https://iili.io/oACGJ7n.png";
const missions: Record<string, string[]> = {
  Hearth: [
    "กล่าวทักทายผู้คน (เป็นผู้เล่นด้วยกันหรือบอทได้) จำนวน 1 โรลเพลย์",
    "นำเครื่องดื่มหรือของว่างอุ่น ๆ ไปแบ่งปันกับใครสักคน (เป็นผู้เล่นด้วยกันหรือบอทได้) จำนวน 1 โรลเพลย์",
    "พูดคุยกับไข่ภูต ห่อหรือให้ความอบอุ่นด้วยผ้าอุ่น ๆ แล้วพาออกไปข้างนอก จำนวน 1 โรลเพลย์",
  ],
  Wander: [
    "ค้นหาสิ่งของเล็ก ๆ ที่หลงลืมหรือไม่ได้ใช้งานมานาน แล้วจัดเก็บให้เข้าที่ ณ ที่พักอาศัยของตนเอง จำนวน 1 โรลเพลย์",
    "พูดคุยและพาไข่ภูตลองเดินทางด้วยเส้นทางใหม่ ๆ จำนวน 1 โรลเพลย์",
    "พาไข่ภูตไปพบคนรู้จัก แล้วเล่าเรื่องการผจญภัยที่น่าตื่นเต้นที่สุดของตนเอง จำนวน 1 โรลเพลย์ ความยาวไม่ต่ำกว่า 250 คำ",
  ],
  Reverie: [
    "เล่าเรื่องราวที่ประทับใจที่สุดให้ไข่ภูตฟัง จำนวน 1 โรลเพลย์ ความยาวไม่ต่ำกว่า 250 คำ",
    "เปิดเพลงหรือเสียงดนตรีที่สื่อถึงความทรงจำแสนสุขของตนเองที่บ้านหรือที่พักอาศัย จำนวน 1 โรลเพลย์",
    "เดินทางไปยังสถานที่แห่งความทรงจำ และทำกิจกรรมที่เคยทำ ณ สถานที่แห่งนั้น จำนวน 1 โรลเพลย์",
  ],
  Still: [
    "เขียนสิ่งที่ทำให้กังวลหรือหนักใจลงบนกระดาษ แล้วพับเก็บหรือฉีกทิ้งอย่างตั้งใจ จำนวน 1 โรลเพลย์",
    "ปิดการแจ้งเตือนและนั่งพักเงียบ ๆ เพื่อใช้เวลากับตัวเอง จำนวน 1 โรลเพลย์",
    "พาไข่ภูตไปยังสถานที่สงบที่มีหิมะ แล้วลองพูดคุยกับมัน จำนวน 1 โรลเพลย์",
  ],
  Wish: [
    "จดความฝันหรือสิ่งที่อยากให้เกิดขึ้นจริง 1 ข้อลงบนกระดาษอย่างชัดเจน จำนวน 1 โรลเพลย์",
    "พาไข่ภูตออกไปทำตามความฝันที่จดไว้กับเพื่อนสนิทหรือคนรู้จัก จำนวน 1 โรลเพลย์",
    "วางไข่ไว้ในที่สลัวหรือใต้แสงไฟนวล ๆ ในยามค่ำคืน แล้วพูดคุยกับไข่ภูตที่ที่พักอาศัย จำนวน 1 โรลเพลย์",
  ],
};
const isRoleplayUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; } };
const isSecureRoleplayUrl = (value: string) => { try { return new URL(value).protocol === "https:"; } catch { return false; } };
const normalizeMissionLinks = (links?: string[] | null) => Array.from({ length: 3 }, (_, index) => typeof links?.[index] === "string" ? links[index] : "");
const quizDraftKey = "knock-knock-quiz-progress";
const normalizeDisplayName = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("th-TH");
type QuizDraft = { displayName: string; step: number; answers: number[]; questionLinks: string[] };

export default function KnockKnockPage() {
  const router = useRouter();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionLinks, setQuestionLinks] = useState<string[]>(Array(5).fill(""));
  const [missionLinks, setMissionLinks] = useState<string[]>(Array(3).fill(""));
  const [eggLink, setEggLink] = useState("");
  const [eggLinkSaved, setEggLinkSaved] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [resolvedWinner, setResolvedWinner] = useState<string | null>(null);
  const [participantId, setParticipantId] = useState("");
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);
  const [updatingMission, setUpdatingMission] = useState<number | null>(null);
  const autoAttemptedLinks = useRef<string[]>(Array(3).fill(""));
  const [missionError, setMissionError] = useState("");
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
  const allMissionsComplete = completedMissions.length === 3;

  useEffect(() => {
    let draftName = "";
    try {
      const rawDraft = window.localStorage.getItem(quizDraftKey);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft) as QuizDraft;
        if (typeof draft.displayName === "string") {
          draftName = draft.displayName;
          setDisplayName(draftName);
        }
      }
    } catch { window.localStorage.removeItem(quizDraftKey); }
    const savedParticipantId = window.localStorage.getItem("knock-knock-participant-id");
    if (!savedParticipantId) return;
    fetch(`/api/knock-knock?participantId=${encodeURIComponent(savedParticipantId)}`)
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 404) {
          window.localStorage.removeItem("knock-knock-participant-id");
          return;
        }
        if (!response.ok) return;
        if (!draftName) setDisplayName(data.participant.displayName);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (showResult || step < 0 || !displayName.trim()) return;
    const draft: QuizDraft = { displayName: displayName.trim().replace(/\s+/g, " "), step, answers, questionLinks };
    window.localStorage.setItem(quizDraftKey, JSON.stringify(draft));
  }, [displayName, step, answers, questionLinks, showResult]);
  const choose = (i: number) => { const next = [...answers]; next[step] = i; setAnswers(next); };
  const beginQuiz = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = displayName.trim().replace(/\s+/g, " ");
    if (!cleanName || cleanName.length > 32) { setNameError("กรุณากรอก Display Name ความยาว 1–32 ตัวอักษร"); return; }
    setIsCheckingName(true);
    setNameError("");
    try {
      const response = await fetch("/api/knock-knock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resume", displayName: cleanName }),
      });
      const data = await response.json();
      if (response.ok) {
        const participant = data.participant;
        const completed = participant.completedMissions || [];
        setDisplayName(participant.displayName);
        setParticipantId(participant.id);
        setResolvedWinner(participant.fairy);
        setCompletedMissions(completed);
        setQuestionLinks(participant.questionLinks || Array(5).fill(""));
        setEggLink(participant.eggLink || "");
        setEggLinkSaved(Boolean(participant.eggLink));
        setMissionLinks(normalizeMissionLinks(participant.missionLinks));
        window.localStorage.setItem("knock-knock-participant-id", participant.id);
        window.localStorage.removeItem(quizDraftKey);
        setShowResult(true);
        if (!participant.eggLink) return;
        if (completed.length === 3) {
          router.push("/knock-knock/fairy");
        }
        return;
      }
      if (response.status !== 404) throw new Error(data.error || "ค้นหาความคืบหน้าไม่สำเร็จ");

      let draft: QuizDraft | null = null;
      try {
        const rawDraft = window.localStorage.getItem(quizDraftKey);
        const savedDraft = rawDraft ? JSON.parse(rawDraft) as QuizDraft : null;
        if (savedDraft && normalizeDisplayName(savedDraft.displayName) === normalizeDisplayName(cleanName)) draft = savedDraft;
      } catch { window.localStorage.removeItem(quizDraftKey); }

      setDisplayName(cleanName);
      setShowResult(false);
      setParticipantId("");
      setResolvedWinner(null);
      setCompletedMissions([]);
      setEggLink("");
      setEggLinkSaved(false);
      setMissionLinks(Array(3).fill(""));
      if (draft) {
        setAnswers(draft.answers || []);
        setQuestionLinks(draft.questionLinks || Array(5).fill(""));
        setStep(Math.min(Math.max(draft.step, 0), 4));
      } else {
        setAnswers([]);
        setQuestionLinks(Array(5).fill(""));
        setStep(0);
      }
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "ค้นหาความคืบหน้าไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsCheckingName(false);
    }
  };

  const saveResult = async () => {
    if (questionLinks.length !== 5 || questionLinks.some((link) => !isRoleplayUrl(link))) { setNameError("กรุณาแนบลิงก์โรลเพลย์ให้ครบทุกคำถาม"); return; }
    setIsSavingResult(true);
    setNameError("");
    try {
      const response = await fetch("/api/knock-knock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", displayName, scores: totals, questionLinks }),
      });
      const data = await response.json();
      if (response.status === 409) {
        setNameError(data.error || "Display Name นี้มีผู้ใช้แล้ว กรุณาเลือกชื่ออื่น");
        setStep(-1);
        return;
      }
      if (!response.ok) throw new Error(data.error || "บันทึกผลไม่สำเร็จ");
      setParticipantId(data.participant.id);
      setCompletedMissions(data.participant.completedMissions || []);
      setQuestionLinks(data.participant.questionLinks || Array(5).fill(""));
      setEggLink(data.participant.eggLink || "");
      setEggLinkSaved(Boolean(data.participant.eggLink));
      setMissionLinks(normalizeMissionLinks(data.participant.missionLinks));
      window.localStorage.setItem("knock-knock-participant-id", data.participant.id);
      window.localStorage.removeItem(quizDraftKey);
      setResolvedWinner(data.participant.fairy);
      setShowResult(true);
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "บันทึกผลไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsSavingResult(false);
    }
  };

  const updateMission = async (missionIndex: number, done: boolean, linkOverride?: string) => {
    if (!participantId) return;
    setUpdatingMission(missionIndex);
    setMissionError("");
    const nextCompleted = done ? [...new Set([...completedMissions, missionIndex])] : completedMissions.filter((index) => index !== missionIndex);
    const nextLinks = normalizeMissionLinks(missionLinks);
    if (linkOverride !== undefined) nextLinks[missionIndex] = linkOverride;
    if (!done) nextLinks[missionIndex] = "";
    setCompletedMissions(nextCompleted);
    setMissionLinks(nextLinks);
    try {
      const response = await fetch("/api/knock-knock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ action: "mission", participantId, missionIndex, done, completedMissions: nextCompleted, missionLinks: nextLinks }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "บันทึกภารกิจไม่สำเร็จ");
      setCompletedMissions(data.participant.completedMissions || []);
      setMissionLinks(normalizeMissionLinks(data.participant.missionLinks));
    } catch (error) {
      setCompletedMissions(completedMissions);
      setMissionError(error instanceof Error ? error.message : "บันทึกภารกิจไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setUpdatingMission(null);
    }
  };

  const handleMissionPaste = (missionIndex: number, event: ReactClipboardEvent<HTMLInputElement>) => {
    const clipboard = event.clipboardData;
    let pasted = "";
    try {
      const plainText = clipboard.getData("text/plain") || clipboard.getData("text");
      const uriList = clipboard.getData("text/uri-list").split(/\r?\n/).find((line) => line.trim() && !line.trim().startsWith("#")) || "";
      const legacyUrl = clipboard.getData("text/x-moz-url").split(/\r?\n/)[0] || "";
      const html = clipboard.getData("text/html");
      const htmlLink = html ? new DOMParser().parseFromString(html, "text/html").querySelector("a[href]")?.getAttribute("href") || "" : "";
      const raw = (plainText || uriList || legacyUrl || htmlLink).trim();
      pasted = (raw.match(/https?:\/\/[^\s<>"']+/i)?.[0] || raw).replace(/[),.;]+$/, "");
    } catch {
      pasted = "";
    }
    if (!pasted) return;
    event.preventDefault();
    setMissionError("");
    event.currentTarget.value = pasted;
    setMissionLinks((current) => Array.from({ length: 3 }, (_, index) => index === missionIndex ? pasted : current[index] || ""));
  };

  useEffect(() => {
    if (!participantId || !eggLinkSaved) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    missionLinks.forEach((link, index) => {
      if (!link) autoAttemptedLinks.current[index] = "";
      if (completedMissions.includes(index) || !isSecureRoleplayUrl(link) || autoAttemptedLinks.current[index] === link) return;
      const timer = setTimeout(() => {
        autoAttemptedLinks.current[index] = link;
        void updateMission(index, true, link);
      }, 350);
      timers.push(timer);
    });
    return () => timers.forEach(clearTimeout);
  }, [participantId, eggLinkSaved, missionLinks, completedMissions]);

  const saveEggLink = async () => {
    if (!isRoleplayUrl(eggLink)) { setMissionError("กรุณาใส่ลิงก์โรลเพลย์ของตอนที่ไข่ปรากฏ"); return; }
    setMissionError("");
    try {
      const response = await fetch("/api/knock-knock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "stageLink", participantId, stage: "egg", url: eggLink }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "บันทึกลิงก์ไม่สำเร็จ");
      setEggLink(data.participant.eggLink);
      setEggLinkSaved(true);
    } catch (error) { setMissionError(error instanceof Error ? error.message : "บันทึกลิงก์ไม่สำเร็จ กรุณาลองใหม่"); }
  };

  const avatar = showResult ? eggImage : results[order[Math.max(step, 0) % 5]].image;
  const title = showResult ? "A Little Egg" : step < 0 ? "Knock, Knock!" : questions[step].en;
  const sub = showResult ? "ไข่ภูตของเจ้า พร้อมภารกิจเพื่อช่วยฟัก" : step < 0 ? "ตอบห้าคำถาม แล้วดูว่าภูตตนไหนรอเจ้าอยู่" : `บทที่ ${step + 1} จาก 5`;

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
            <div className="kk-frame kk-gallery">{order.map((k) => <figure key={k}><Image src={results[k].image} alt={results[k].th} width={80} height={100} unoptimized draggable={false} /></figure>)}</div>
          </aside>

          <section className="kk-main" aria-live="polite">
            {!showResult ? (step < 0 ? <div className="kk-scene" key="intro">
              <div className="kk-head"><span className="kk-badge">✦</span><h2>เสียงเคาะนั้น…เป็นของเจ้า</h2></div>
              <div className="kk-bubble">กรอก Display Name แล้วกดเริ่มได้เลย ถ้าเป็นชื่อเดิมเราจะพาไปต่อจากจุดที่ค้างไว้ หากเป็นชื่อใหม่จะเริ่มเรื่องราวตั้งแต่ต้น</div>
              <form className="kk-name-form" onSubmit={beginQuiz}>
                <label htmlFor="kk-display-name">Display Name</label>
                <input id="kk-display-name" name="displayName" value={displayName} maxLength={32} autoComplete="nickname" placeholder="ชื่อที่ใช้แสดง" onChange={(event) => { setDisplayName(event.target.value); setNameError(""); }} />
                {nameError && <p className="kk-error" role="alert">{nameError}</p>}
                <button className="kk-primary" type="submit" disabled={isCheckingName}>{isCheckingName ? "กำลังค้นหาความคืบหน้า…" : "เริ่ม / ทำต่อ →"}</button>
                <p className="kk-note">ชื่อยาวไม่เกิน 32 ตัวอักษร · ใช้ชื่อเดิมเพื่อกลับมาทำต่อ</p>
              </form>
            </div> : <div className="kk-scene" key={step}>
              <div className="kk-progress"><i style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
              <div className="kk-head"><span className="kk-badge">{step + 1}</span><h2>{questions[step].th}</h2></div>
              <div className="kk-bubble">{questions[step].story}</div>
              <h3 className="kk-prompt">“{questions[step].prompt}”</h3>
              <div className="kk-options">{questions[step].answers.map((answer, i) => <button key={answer} className={`kk-option ${answers[step] === i ? "selected" : ""}`} onClick={() => choose(i)}><span>{String.fromCharCode(65 + i)}</span><em>{answer}</em></button>)}</div>
              <label className="kk-link-label" htmlFor={`question-link-${step}`}>ลิงก์โรลเพลย์ของคำถามนี้ <b>จำเป็น</b></label>
              <input className="kk-link-input" id={`question-link-${step}`} type="url" required placeholder="https://…" value={questionLinks[step]} onChange={(event) => setQuestionLinks((current) => current.map((link, index) => index === step ? event.target.value : link))} />
              {nameError && <p className="kk-error" role="alert">{nameError}</p>}
              <div className="kk-controls"><button className="kk-previous" onClick={() => setStep(step - 1)}>← ก่อนหน้า</button><button className="kk-primary" disabled={answers[step] === undefined || answers[step] < 0 || !isRoleplayUrl(questionLinks[step] || "") || isSavingResult} onClick={() => step === 4 ? void saveResult() : setStep(step + 1)}>{isSavingResult ? "กำลังบันทึก…" : step === 4 ? "เปิดไข่" : "ถัดไป"} →</button></div>
            </div>) : <div className="kk-scene kk-egg-result" key="result">
              <div className="kk-head"><span className="kk-badge">✦</span><h2>เจ้าได้รับไข่ภูต</h2></div>
              <div className="kk-result-art"><Image src={eggImage} alt="ไข่ภูต" width={300} height={300} unoptimized draggable={false} /></div>
              {!eggLinkSaved ? <form className="kk-stage-link-form" onSubmit={(event) => { event.preventDefault(); void saveEggLink(); }}>
                <div className="kk-bubble">ก่อนรับภารกิจ กรุณาแนบลิงก์โรลเพลย์ตอนที่ไข่ภูตปรากฏ</div>
                <label className="kk-link-label" htmlFor="egg-roleplay-link">ลิงก์โรลเพลย์ของฉากไข่ปรากฏ <b>จำเป็น</b></label>
                <input className="kk-link-input" id="egg-roleplay-link" type="url" required placeholder="https://…" value={eggLink} onChange={(event) => setEggLink(event.target.value)} />
                {missionError && <p className="kk-error" role="alert">{missionError}</p>}
                <button className="kk-primary" type="submit" disabled={!isRoleplayUrl(eggLink)}>บันทึกลิงก์และดูภารกิจ →</button>
              </form> : <>
              <div className="kk-bubble">ไข่ใบนี้กำลังรอพลังจากเจ้า ทำภารกิจทั้ง 3 ข้อด้านล่างให้สำเร็จ เพื่อช่วยให้ภูตตัวน้อยได้ฟักออกมา</div>
              <div className="kk-mission-heading"><span>📜</span><div><strong>ภารกิจฟักไข่</strong><small>ทำตามลำดับไหนก่อนก็ได้ · ที่ไหนก็ได้</small></div></div>
              <ol className="kk-mission-list">{missions[winner].map((mission, index) => {
                const done = completedMissions.includes(index);
                return <li className={done ? "done" : ""} key={mission}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><p>{mission}</p><label className="kk-link-label" htmlFor={`mission-link-${index}`}>ลิงก์โรลเพลย์ <b>จำเป็น</b></label><input className="kk-link-input" id={`mission-link-${index}`} type="text" inputMode="url" autoComplete="url" spellCheck={false} required placeholder="https://…" value={missionLinks[index] || ""} onPaste={(event) => handleMissionPaste(index, event)} onChange={(event) => { const value = event.currentTarget.value; setMissionLinks((current) => Array.from({ length: 3 }, (_, linkIndex) => linkIndex === index ? value : current[linkIndex] || "")); }} /></div>
                  <button className="kk-mission-check" type="button" aria-pressed={done} disabled={updatingMission !== null || (!done && !isRoleplayUrl(missionLinks[index] || ""))} onClick={() => void updateMission(index, !done)}>
                    <i>{updatingMission === index ? "…" : done ? "✓" : "○"}</i>{updatingMission === index ? "กำลังบันทึก…" : done ? "ทำแล้ว" : "ทำสำเร็จ"}
                  </button>
                </li>;
              })}</ol>
              {missionError && <p className="kk-error" role="alert">{missionError}</p>}
              {allMissionsComplete ? <div className="kk-unlock-ready" aria-live="polite">
                <p>ภารกิจครบทั้ง 3 ข้อแล้ว ไข่พร้อมฟักออกมาเป็นภูตของเจ้า</p>
                <p>ก่อนเปิดหน้าภูต แนบลิงก์โรลเพลย์ตอนภูตปรากฏอีก 1 ลิงก์ที่หน้าเปิดไข่</p>
                <Link className="kk-primary kk-fairy-link" href="/knock-knock/fairy">แนบลิงก์และไปพบภูต →</Link>
              </div> : <p className="kk-unlock-hint">วางลิงก์ของภารกิจที่ทำแล้ว ระบบจะบันทึกและทำเครื่องหมายให้อัตโนมัติ หรือกรอกลิงก์เองแล้วกด “ทำสำเร็จ”</p>}
              <Link className="kk-roster-return" href="/knock-knock/roster">เปิดสมุดรายชื่อผู้ร่วมทดสอบ →</Link>
              <Link className="kk-roster-return" href="/knock-knock/forum-code">สร้างโค้ดตอบกระทู้จากลิงก์ที่บันทึกไว้ →</Link>
              </>}
            </div>}
          </section>
        </div>
      </div>
    </div>
  </main>;
}
