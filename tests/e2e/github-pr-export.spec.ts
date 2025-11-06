import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test("Test case 4 : As a product owner, I want to see how many open pull requests are there for our product and the PRs list in a csv ", async ({ page }) => {

  await page.goto("https://github.com/appwrite/appwrite/pulls");

const prs = await page.$$eval(".js-issue-row", (rows) =>
  rows.map((el) => {
    const titleEl = el.querySelector("a.Link--primary");
    const createdEl = el.querySelector("relative-time");
    const authorEl = el.querySelector(".opened-by a");

    const title = titleEl ? (titleEl as HTMLElement).innerText.trim() : "";
    const created = createdEl ? createdEl.getAttribute("datetime") || "" : "";
    const author = authorEl ? (authorEl as HTMLElement).innerText.trim() : "";

    return { title, created, author };
  })
);

  const outDir = path.resolve(process.cwd(), 'test-results', 'artifacts');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'prs.csv');

  let csv = "Title,Created Date,Author\n";
  prs.forEach(r => csv += `${r.title.replace(/,/g, "")},${r.created},${r.author}\n`);
  fs.writeFileSync(outFile, csv);

  console.log(`CSV file saved: ${outFile}`);
});
