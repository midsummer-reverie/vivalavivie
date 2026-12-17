import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

async function getDatabase() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const sql = neon(process.env.DATABASE_URL);
  await sql`
    CREATE TABLE IF NOT EXISTS "KnockKnockParticipants" (
      id TEXT PRIMARY KEY,
      "displayName" TEXT NOT NULL,
      "normalizedName" TEXT NOT NULL UNIQUE,
      fairy TEXT NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS "KnockKnockTieRotations" (
      "tieKey" TEXT PRIMARY KEY,
      "nextIndex" INTEGER NOT NULL DEFAULT 0 CHECK ("nextIndex" >= 0)
    )
  `;
  await sql`ALTER TABLE "KnockKnockParticipants" ADD COLUMN IF NOT EXISTS "completedMissions" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[]`;
  await sql`ALTER TABLE "KnockKnockParticipants" ADD COLUMN IF NOT EXISTS "questionLinks" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`;
  await sql`ALTER TABLE "KnockKnockParticipants" ADD COLUMN IF NOT EXISTS "eggLink" TEXT`;
  await sql`ALTER TABLE "KnockKnockParticipants" ADD COLUMN IF NOT EXISTS "missionLinks" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`;
  await sql`ALTER TABLE "KnockKnockParticipants" ADD COLUMN IF NOT EXISTS "fairyLink" TEXT`;
  return sql;
}

const fairies = new Set(["Hearth", "Wander", "Reverie", "Still", "Wish"]);

function normalizeName(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ");
}
function validRoleplayLink(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; }
}

export async function GET(request: Request) {
  try {
    const sql = await getDatabase();
    const participantId = new URL(request.url).searchParams.get("participantId");
    if (participantId) {
      const rows = await sql`
        SELECT id, "displayName", fairy, "completedMissions", "questionLinks", "eggLink", "missionLinks", "fairyLink", "createdAt"
        FROM "KnockKnockParticipants"
        WHERE id = ${participantId}
        LIMIT 1
      `;
      if (rows.length === 0) return NextResponse.json({ error: "ไม่พบข้อมูลผู้ร่วมทดสอบ" }, { status: 404 });
      if (new URL(request.url).searchParams.get("requireComplete") === "true" && (rows[0].completedMissions || []).length < 3) {
        return NextResponse.json({ error: "ต้องทำภารกิจให้ครบทั้ง 3 ข้อก่อน" }, { status: 403 });
      }
      return NextResponse.json({ participant: rows[0] });
    }
    const participants = await sql`
      SELECT id, "displayName", fairy, "completedMissions", "questionLinks", "eggLink", "missionLinks", "fairyLink", "createdAt"
      FROM "KnockKnockParticipants"
      ORDER BY "createdAt" DESC
    `;
    return NextResponse.json({ participants });
  } catch (error) {
    console.error("Knock Knock roster error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดรายชื่อได้" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const displayName = typeof body?.displayName === "string" ? normalizeName(body.displayName) : "";
    if (!["mission", "stageLink"].includes(body.action) && (displayName.length < 1 || displayName.length > 32)) {
      return NextResponse.json({ error: "กรุณาใช้ Display Name ความยาว 1–32 ตัวอักษร" }, { status: 400 });
    }

    const normalizedName = displayName.toLocaleLowerCase("th-TH");
    const sql = await getDatabase();

    if (body.action === "check") {
      const existing = await sql`
        SELECT 1 FROM "KnockKnockParticipants"
        WHERE "normalizedName" = ${normalizedName}
        LIMIT 1
      `;
      return NextResponse.json({ available: existing.length === 0 });
    }

    if (body.action === "resume") {
      const participant = await sql`
        SELECT id, "displayName", fairy, "completedMissions", "questionLinks", "eggLink", "missionLinks", "fairyLink", "createdAt"
        FROM "KnockKnockParticipants"
        WHERE "normalizedName" = ${normalizedName}
        LIMIT 1
      `;
      if (participant.length === 0) return NextResponse.json({ error: "ไม่พบ Display Name นี้ในสมุดภารกิจ" }, { status: 404 });
      return NextResponse.json({ participant: participant[0] });
    }

    if (body.action === "stageLink") {
      if (typeof body.participantId !== "string" || !["egg", "fairy"].includes(body.stage) || !validRoleplayLink(body.url)) return NextResponse.json({ error: "กรุณาใส่ลิงก์โรลเพลย์ที่ถูกต้อง" }, { status: 400 });
      const column = body.stage === "egg" ? "eggLink" : "fairyLink";
      if (body.stage === "fairy") {
        const check = await sql`SELECT "completedMissions" FROM "KnockKnockParticipants" WHERE id=${body.participantId}`;
        if (!check.length || (check[0].completedMissions || []).length < 3) return NextResponse.json({ error: "ต้องทำภารกิจให้ครบก่อน" }, { status: 403 });
      }
      const participant = await sql`UPDATE "KnockKnockParticipants" SET ${sql.unsafe(`"${column}"`)}=${body.url} WHERE id=${body.participantId} RETURNING id, "displayName", fairy, "eggLink", "fairyLink"`;
      if (!participant.length) return NextResponse.json({ error: "ไม่พบข้อมูลผู้ร่วมทดสอบ" }, { status: 404 });
      return NextResponse.json({ participant: participant[0] });
    }

    if (body.action === "mission") {
      const missionIndex = Number(body.missionIndex);
      if (typeof body.participantId !== "string" || !Number.isInteger(missionIndex) || missionIndex < 0 || missionIndex > 2 || typeof body.done !== "boolean" || !Array.isArray(body.completedMissions) || body.completedMissions.length > 3 || body.completedMissions.some((index: unknown) => typeof index !== "number" || !Number.isInteger(index) || index < 0 || index > 2) || new Set(body.completedMissions).size !== body.completedMissions.length || !Array.isArray(body.missionLinks) || body.missionLinks.length !== 3 || body.missionLinks.some((link: unknown, i: number) => body.completedMissions.includes(i) && !validRoleplayLink(link)) || (body.done && !validRoleplayLink(body.missionLinks[missionIndex]))) {
        return NextResponse.json({ error: "ข้อมูลภารกิจไม่ถูกต้อง" }, { status: 400 });
      }
      const participant = await sql`
        UPDATE "KnockKnockParticipants"
        SET "completedMissions" = CASE
          WHEN ${body.done} THEN
            CASE WHEN ${missionIndex} = ANY("completedMissions") THEN "completedMissions"
              ELSE array_append("completedMissions", ${missionIndex}) END
          ELSE array_remove("completedMissions", ${missionIndex})
        END, "missionLinks" = ${body.missionLinks}::TEXT[]
        WHERE id = ${body.participantId}
        RETURNING id, "displayName", fairy, "completedMissions", "missionLinks", "createdAt"
      `;
      if (participant.length === 0) return NextResponse.json({ error: "ไม่พบข้อมูลผู้ร่วมทดสอบ" }, { status: 404 });
      return NextResponse.json({ participant: participant[0] });
    }

    if (body.action !== "save" || !body.scores || typeof body.scores !== "object") {
      return NextResponse.json({ error: "ข้อมูลผลลัพธ์ไม่ถูกต้อง" }, { status: 400 });
    }
    if (!Array.isArray(body.questionLinks) || body.questionLinks.length !== 5 || body.questionLinks.some((link: unknown) => !validRoleplayLink(link))) return NextResponse.json({ error: "กรุณาแนบลิงก์โรลเพลย์ให้ครบทั้ง 5 คำถาม" }, { status: 400 });

    const scores = Object.fromEntries([...fairies].map((fairy) => [fairy, body.scores[fairy]])) as Record<string, number>;
    const scoreValues = Object.values(scores);
    if (scoreValues.some((score) => !Number.isInteger(score) || score < 0 || score > 5) || scoreValues.reduce((sum, score) => sum + score, 0) !== 5) {
      return NextResponse.json({ error: "คะแนนคำตอบไม่ถูกต้อง" }, { status: 400 });
    }
    const highestScore = Math.max(...scoreValues);
    const tiedFairies = ["Hearth", "Wander", "Reverie", "Still", "Wish"].filter((fairy) => scores[fairy] === highestScore);

    try {
      let participant;
      if (tiedFairies.length === 1) {
        participant = await sql`
          INSERT INTO "KnockKnockParticipants" (id, "displayName", "normalizedName", fairy, "questionLinks")
          VALUES (${randomUUID()}, ${displayName}, ${normalizedName}, ${tiedFairies[0]}, ${body.questionLinks}::TEXT[])
          RETURNING id, "displayName", fairy, "completedMissions", "questionLinks", "eggLink", "missionLinks", "fairyLink", "createdAt"
        `;
      } else {
        const tieKey = tiedFairies.join("|");
        const tieCases = tiedFairies.map((fairy, index) => `WHEN ${index} THEN '${fairy}'`).join(" ");
        participant = await sql`
          WITH rotation AS (
            INSERT INTO "KnockKnockTieRotations" ("tieKey", "nextIndex")
            VALUES (${tieKey}, 1)
            ON CONFLICT ("tieKey") DO UPDATE
              SET "nextIndex" = "KnockKnockTieRotations"."nextIndex" + 1
            RETURNING "nextIndex" - 1 AS turn
          ), chosen AS (
            SELECT CASE (rotation.turn % ${tiedFairies.length}) ${sql.unsafe(tieCases)} END AS fairy
            FROM rotation
          )
          INSERT INTO "KnockKnockParticipants" (id, "displayName", "normalizedName", fairy, "questionLinks")
          SELECT ${randomUUID()}, ${displayName}, ${normalizedName}, chosen.fairy, ${body.questionLinks}::TEXT[]
          FROM chosen
          RETURNING id, "displayName", fairy, "completedMissions", "questionLinks", "eggLink", "missionLinks", "fairyLink", "createdAt"
        `;
      }
      return NextResponse.json({ participant: participant[0] }, { status: 201 });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
        return NextResponse.json({ error: "Display Name นี้มีผู้ใช้แล้ว กรุณาเลือกชื่ออื่น" }, { status: 409 });
      }
      throw error;
    }
  } catch (error) {
    console.error("Knock Knock participant error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกผลได้ กรุณาลองใหม่อีกครั้ง" }, { status: 500 });
  }
}
