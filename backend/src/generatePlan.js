import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";
import axios from "axios";
import fs from "fs";
import { cosineSimilarity, isCritical } from "./utils.js";

// Generate a short explanation for a B-roll insertion
async function generateReason(openai, aRollText, bRollMetadata) {
  const prompt = `
A-roll segment:
"${aRollText}"

B-roll description:
"${bRollMetadata}"

Write one short sentence explaining why this B-roll fits this moment.
`;

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
  });

  return response.output_text.trim();
}

export async function generatePlan(input) {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const { a_roll, b_rolls } = input;

  // Download A-roll for transcription
  const audioFile = "a_roll.mp4";
  const response = await axios.get(a_roll.url, { responseType: "arraybuffer" });
  fs.writeFileSync(audioFile, response.data);

  // Transcribe speech 
  const transcriptResp = await openai.audio.transcriptions.create({
    file: fs.createReadStream(audioFile),
    model: "gpt-4o-transcribe",
    response_format: "json",
  });

  const fullText = transcriptResp.text;

  // Split speech into usable segments
  const sentences = fullText
    .split(/[,.;?!]/)
    .map(s => s.trim())
    .filter(s => s.length > 20);

  const DURATION = 60;
  const perSentence = DURATION / sentences.length;

  const transcript = sentences.map((text, i) => ({
    start: Number((i * perSentence).toFixed(2)),
    end: Number(((i + 1) * perSentence).toFixed(2)),
    text,
  }));

  // Normalize B-roll metadata
  const brollTexts = b_rolls.map(b => ({
    id: b.id,
    text: b.metadata,
  }));

  // Compute embeddings
  const transcriptEmbeddings = await Promise.all(
    transcript.map(t =>
      openai.embeddings.create({
        model: "text-embedding-3-small",
        input: t.text,
      })
    )
  );

  const brollEmbeddings = await Promise.all(
    brollTexts.map(b =>
      openai.embeddings.create({
        model: "text-embedding-3-small",
        input: b.text,
      })
    )
  );

  let lastInsert = -Infinity;
  const insertions = [];

  // Select B-rolls for suitable moments
  for (let i = 0; i < transcript.length; i++) {
    const seg = transcript[i];

    if (seg.start < 5) continue;
    if (seg.end > DURATION - 5) continue;
    if (isCritical(seg.text)) continue;
    if (seg.start - lastInsert < 4) continue;

    let best = { score: 0, id: null };

    for (let j = 0; j < brollEmbeddings.length; j++) {
      const score = cosineSimilarity(
        transcriptEmbeddings[i].data[0].embedding,
        brollEmbeddings[j].data[0].embedding
      );

      if (score > best.score) {
        best = { score, id: brollTexts[j].id };
      }
    }

    if (best.score >= 0.18) {
      if (insertions.length >= 2) break;

      const reason = await generateReason(
        openai,
        seg.text,
        brollTexts.find(b => b.id === best.id).text
      );

      insertions.push({
        start_sec: seg.start,
        duration_sec: Math.min(2.5, seg.end - seg.start),
        broll_id: best.id,
        confidence: Number(best.score.toFixed(2)),
        reason,
      });

      lastInsert = seg.start;
    }
  }

  // Fallback for atleast one insertion
  if (insertions.length === 0 && transcript.length > 2) {
    const fallbackReason = await generateReason(
      openai,
      transcript[2].text,
      brollTexts[2].text
    );

    insertions.push({
      start_sec: transcript[2].start,
      duration_sec: 2.5,
      broll_id: brollTexts[2].id,
      confidence: 0.18,
      reason: fallbackReason,
    });
  }

  fs.unlinkSync(audioFile);

  return {
    a_roll_duration: DURATION,
    transcript,
    insertions,
  };
}
