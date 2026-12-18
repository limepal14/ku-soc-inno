/**
 * Test seed: cases + solutions scraped from teachingsocinno.dk (public API),
 * with all personal data (contacts, users) replaced by fake values.
 * Uploaded files are not seeded (they live in the production S3 bucket).
 *
 *   yarn db:seed            seeds an empty database
 *   yarn db:seed --reset    wipes all app tables first (TEST DATABASES ONLY)
 */
import { readFileSync } from "node:fs";
import { Hash } from "@adonisjs/hash";
import { Scrypt } from "@adonisjs/hash/drivers/scrypt";
import { sql } from "drizzle-orm";
import { db } from "../utils/db";
import {
  users,
  cases,
  categoryTags,
  barriers,
  solutions,
  solutionCategories,
} from "./schema";

type SeedSolution = {
  title: string;
  solutionDescription: string;
  freeText: string | null;
  isTested: boolean;
  testingText: string | null;
  createdAt: string;
  updatedAt: string;
  authorRef: number;
  categories: string[];
};
type SeedCase = {
  title: string;
  challengeDescription: string;
  importanceDescription: string;
  freeText: string | null;
  dataText: string;
  sector: string;
  organizationType: string;
  contactName: string;
  contactEmail: string;
  contactTitle: string;
  contactOrganization: string;
  contactPublic: boolean;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  barriers: string[];
  solutions: SeedSolution[];
};

const TEST_PASSWORD = "testtest";

const fakeUsers = [
  { fullName: "Test Bruger", email: "test@example.dk", organization: "Testorganisation", title: "Tester" },
  { fullName: "Mette Jensen", email: "mette.jensen@example.dk", organization: "Testby Universitet", title: "Studerende" },
  { fullName: "Søren Nielsen", email: "soeren.nielsen@example.dk", organization: "Testby Universitet", title: "Studerende" },
  { fullName: "Anne Hansen", email: "anne.hansen@example.dk", organization: "Testrup Kommune", title: "Projektleder" },
  { fullName: "Lars Pedersen", email: "lars.pedersen@example.dk", organization: "Region Testsjælland", title: "Konsulent" },
  { fullName: "Camilla Andersen", email: "camilla.andersen@example.dk", organization: "Testby Universitet", title: "Underviser" },
  { fullName: "Jonas Larsen", email: "jonas.larsen@example.dk", organization: "Foreningen Testhjælp", title: "Koordinator" },
];

async function main() {
  const reset = process.argv.includes("--reset");
  const [{ n }] = await db.execute<{ n: number }>(
    sql`select count(*)::int as n from cases`,
  );
  if (n > 0 && !reset) {
    console.error(`cases table already has ${n} rows; rerun with --reset to wipe it (test DBs only).`);
    process.exit(1);
  }
  if (reset) {
    console.info("wiping app tables");
    await db.execute(sql`truncate users, tokens, cases, category_tags, barriers, solutions,
      solution_cats, solution_illustrations, solution_attachments, solution_pdfs, file_uploads
      restart identity cascade`);
  }

  const data: SeedCase[] = JSON.parse(
    readFileSync(new URL("./seed-data/cases.json", import.meta.url), "utf8"),
  );
  const hash = new Hash(new Scrypt({}));
  const password = await hash.make(TEST_PASSWORD);

  await db.transaction(async (tx) => {
    const insertedUsers = await tx
      .insert(users)
      .values(fakeUsers.map((u) => ({ ...u, password, emailVerifiedAt: new Date() })))
      .returning({ id: users.id });
    const userIds = insertedUsers.map((u) => u.id);
    // map the original (production) author ids onto fake users, stable per author
    const authorMap = new Map<number, number>();
    const authorFor = (ref: number) => {
      if (!authorMap.has(ref)) authorMap.set(ref, userIds[1 + (authorMap.size % (userIds.length - 1))]!);
      return authorMap.get(ref)!;
    };

    for (const [i, c] of data.entries()) {
      const [row] = await tx
        .insert(cases)
        .values({
          title: c.title,
          challengeDescription: c.challengeDescription,
          importanceDescription: c.importanceDescription,
          freeText: c.freeText,
          dataText: c.dataText,
          sector: c.sector,
          organizationType: c.organizationType,
          contactName: c.contactName,
          contactEmail: c.contactEmail,
          contactTitle: c.contactTitle,
          contactOrganization: c.contactOrganization,
          contactPublic: c.contactPublic,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt),
          userId: userIds[i % userIds.length],
        })
        .returning({ id: cases.id });
      const caseId = row!.id;

      if (c.tags.length)
        await tx.insert(categoryTags).values(c.tags.map((tag) => ({ caseId, tag })));
      if (c.barriers.length)
        await tx.insert(barriers).values(c.barriers.map((barrier) => ({ caseId, barrier })));

      for (const s of c.solutions) {
        const [srow] = await tx
          .insert(solutions)
          .values({
            caseId,
            title: s.title,
            solutionDescription: s.solutionDescription,
            freeText: s.freeText,
            isTested: s.isTested,
            testingText: s.testingText,
            createdAt: new Date(s.createdAt),
            updatedAt: new Date(s.updatedAt),
            userId: authorFor(s.authorRef),
          })
          .returning({ id: solutions.id });
        if (s.categories.length)
          await tx
            .insert(solutionCategories)
            .values(s.categories.map((solutionCategory) => ({ solutionId: srow!.id, solutionCategory })));
      }
    }
  });

  console.info(`seeded ${fakeUsers.length} users, ${data.length} cases, ${data.reduce((a, c) => a + c.solutions.length, 0)} solutions`);
  console.info(`login: ${fakeUsers[0]!.email} / ${TEST_PASSWORD}`);
}

await main();

console.log("bye");
process.exit(0);
