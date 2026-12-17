export const forumCssUrl = "https://midsummer-reverie.github.io/rpth-code/knockknock-form.css";

export const forumFairyInfo: Record<string, { name: string; theme: string; image: string }> = {
  Hearth: { name: "Sunny Hugger — ภูตแห่งความอบอุ่น", theme: "hearth", image: "https://iili.io/oA3Yel2.png" },
  Wander: { name: "Curious Voyager — ภูตแห่งการเดินทาง", theme: "wander", image: "https://iili.io/oA3aRJS.png" },
  Reverie: { name: "Dreamy Chronicler — ภูตแห่งความทรงจำ", theme: "reverie", image: "https://iili.io/oA3aSgp.png" },
  Still: { name: "Peaceful Soul — ภูตแห่งความสงบ", theme: "still", image: "https://iili.io/oA3caYN.png" },
  Wish: { name: "Wishing Stargazer — ภูตแห่งคำอธิษฐาน", theme: "wish", image: "https://iili.io/oA3cUCb.png" },
};

export type ForumCodeParticipant = {
  displayName: string;
  fairy: string;
  questionLinks?: string[];
  eggLink?: string | null;
  missionLinks?: string[];
  fairyLink?: string | null;
};

const questionTitles = ["สถานการณ์ 1 · Knock, Knock!", "สถานการณ์ 2 · A Gift for a Stranger", "สถานการณ์ 3 · The Lost Little One", "สถานการณ์ 4 · What Remains of Yesterday", "สถานการณ์ 5 · One Last Wish"];
const validUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; } };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export function makeForumReplyCode(participant: ForumCodeParticipant) {
  const fairy = forumFairyInfo[participant.fairy] || forumFairyInfo.Wish;
  const linkRow = (label: string, url?: string | null) => `<div class="kk-forum-card__item"><span class="kk-forum-card__label">${escapeHtml(label)}</span>${url && validUrl(url) ? `<a class="kk-forum-card__link" style="color:#fff !important;-webkit-text-fill-color:#fff;text-decoration:none !important;" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">เปิดลิงก์โรลเพลย์ ↗</a>` : `<span class="kk-forum-card__missing">ยังไม่ได้แนบลิงก์</span>`}</div>`;
  const questions = Array.from({ length: 5 }, (_, index) => linkRow(questionTitles[index], participant.questionLinks?.[index])).join("");
  const missions = Array.from({ length: 3 }, (_, index) => linkRow(`ภารกิจ ${index + 1}`, participant.missionLinks?.[index])).join("");
  return `<link rel="stylesheet" href="${forumCssUrl}"><div class="kk-forum-card" style="width:80%;margin:auto;" data-fairy="${fairy.theme}"><div class="kk-forum-card__header"><div class="kk-forum-card__images"><img class="kk-forum-card__logo" src="https://iili.io/oA35izb.png" alt="Knock, Knock, Who’s There?"><img class="kk-forum-card__fairy" src="${fairy.image}" alt="${escapeHtml(fairy.name)}"></div><div class="kk-forum-card__eyebrow">KNOCK, KNOCK! · WINTER TALE</div><div class="kk-forum-card__title">${escapeHtml(participant.displayName)} <span class="kk-forum-card__sub">กับ ${escapeHtml(fairy.name)}</span></div></div><div class="kk-forum-card__section"><div class="kk-forum-card__heading">ตอบสนองตามสถานการณ์</div><div class="kk-forum-card__list">${questions}</div></div><div class="kk-forum-card__section"><div class="kk-forum-card__heading">ตอบสนองไข่ที่ปรากฏขึ้นมา</div><div class="kk-forum-card__list">${linkRow("ไข่ภูตปรากฏ", participant.eggLink)}</div></div><div class="kk-forum-card__section"><div class="kk-forum-card__heading">ภารกิจ</div><div class="kk-forum-card__list">${missions}</div></div><div class="kk-forum-card__section"><div class="kk-forum-card__heading">ตอบสนองไข่ที่ฟักเป็นภูต</div><div class="kk-forum-card__list">${linkRow(`รีแอคกับ ${fairy.name}`, participant.fairyLink)}</div></div></div>`;
}
