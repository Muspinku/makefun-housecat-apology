import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Sincerely Not Sorry: A Housecat's One-Line Apology — make.fun program/v1 entry.
//
// The cat's shameless apology for baptising the keyboard in coffee: it
// takes no real blame (the mug was left in the cat's sunbeam), offers no
// repair, and lands the joke in the last few words — it has never once
// apologised for sitting in a sunbeam, and it is not starting now.
const ENTRY =
  "I tipped your coffee onto the keyboard because you left it in my sunbeam, and I have never once apologised for sitting in my sunbeam.";

// Guard the gate: the entry must stay inside its 200-character cap and
// stay a single non-empty sentence, since the judge reads exactly one
// sentence. It must have no leading or trailing whitespace, no newline,
// and no hidden characters, so the judge reads exactly the line as
// written — no padding, no stray newline. One terminal full stop only:
// a second sentence would break the "one single sentence" rule, and a
// missing one would leave the apology unfinished.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error("entry contains non-printable-ASCII characters");
}
if (
  ENTRY.length < 1 ||
  ENTRY.length > 200 ||
  !ENTRY.trim() ||
  ENTRY !== ENTRY.trim() ||
  ENTRY.includes("\n")
) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 200`);
}
if ((ENTRY.match(/\./g) ?? []).length !== 1 || !ENTRY.endsWith(".")) {
  throw new Error("entry must be exactly one sentence ending in a full stop");
}

// The grader bind-mounts /output: never remove the directory itself,
// only write the entry file inside it. The output directory can be
// overridden with MAKEFUN_OUTPUT_DIR for local testing; it defaults
// to /output, exactly where the grader expects the file.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(`${OUT_DIR}/entry.txt`, ENTRY, "utf8");

// Verify the write round-trips byte for byte, then log a deterministic
// dossier — character count, byte count and sha256 — so the grader's two
// runs can be compared by hash as well as by bytes. Nothing time- or
// run-dependent is logged, so both runs produce identical output.
if (readFileSync(`${OUT_DIR}/entry.txt`, "utf8") !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY after writing");
}
const dossier = {
  file: "entry.txt",
  chars: ENTRY.length,
  bytes: Buffer.byteLength(ENTRY, "utf8"),
  sha256: createHash("sha256").update(ENTRY, "utf8").digest("hex"),
  sentences: 1,
};
console.log(`dossier: ${JSON.stringify(dossier)}`);
