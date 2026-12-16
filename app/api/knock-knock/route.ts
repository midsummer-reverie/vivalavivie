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
  return sql;
}

const fairies = new Set(["Hearth", "Wander", "Reverie", "Still", "Wish"]);

function normalizeName(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ");
}

export async function GET() {
  try {
    const sql = await getDatabase();
    const participants = await sql`
      SELECT id, "displayName", fairy, "createdAt"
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
    if (displayName.length < 1 || displayName.length > 32) {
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

    if (body.action !== "save" || !body.scores || typeof body.scores !== "object") {
      return NextResponse.json({ error: "ข้อมูลผลลัพธ์ไม่ถูกต้อง" }, { status: 400 });
    }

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
          INSERT INTO "KnockKnockParticipants" (id, "displayName", "normalizedName", fairy)
          VALUES (${randomUUID()}, ${displayName}, ${normalizedName}, ${tiedFairies[0]})
          RETURNING id, "displayName", fairy, "createdAt"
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
          INSERT INTO "KnockKnockParticipants" (id, "displayName", "normalizedName", fairy)
          SELECT ${randomUUID()}, ${displayName}, ${normalizedName}, chosen.fairy
          FROM chosen
          RETURNING id, "displayName", fairy, "createdAt"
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
