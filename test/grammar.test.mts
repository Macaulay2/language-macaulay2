//
// Validation for the TextMate grammars in grammars/.
//
// These grammars are generated (see generate-grammar.m2).  Every regex has to
// be valid Oniguruma, the engine TextMate grammars are written for, and PCRE,
// which Linguist compiles them with.  The linguist job in the GitHub Actions
// workflow checks PCRE.
//

import * as assert from "assert";
import * as fs from "fs";
import * as path from "path";
import { suite, test } from "node:test";

import {
  render,
  readTokens,
  format,
  generatedElsewhere,
} from "../scripts/generate-syntax.js";

const projectRoot = path.resolve(import.meta.dirname, "..");
const grammarsDir = path.join(projectRoot, "grammars");

interface Grammar {
  repository?: { [key: string]: unknown };
}

function readGrammar(file: string): Grammar {
  return JSON.parse(fs.readFileSync(path.join(grammarsDir, file), "utf8"));
}

//
// Every .json file in grammars/, because that is what Linguist and Pulsar
// load as a grammar.  The .in templates are not grammars and are left out.
//
const grammarFiles: string[] = fs
  .readdirSync(grammarsDir)
  .filter((file) => file.endsWith(".json"))
  .sort();

suite("TextMate Grammars", () => {
  test("every grammar is present in grammars/", () => {
    assert.deepStrictEqual(grammarFiles, [
      "macaulay2.tmLanguage.json",
      "simpledoc.tmLanguage.json",
    ]);
  });

  grammarFiles.forEach((file) => {
    suite(file, () => {
      test("every pattern is reachable from the root or an include", () => {
        const grammar = readGrammar(file);
        const repository = grammar.repository ?? {};
        const raw = fs.readFileSync(path.join(grammarsDir, file), "utf8");

        const unreferenced = Object.keys(repository).filter(
          (key) => !raw.includes(`"#${key}"`),
        );

        assert.deepStrictEqual(
          unreferenced,
          [],
          `repository entries nothing includes: ${unreferenced.join(", ")}`,
        );
      });
    });
  });

  suite("generated files are in sync with their templates", () => {
    test("re-rendering the templates reproduces what is committed", async () => {
      // Pure JavaScript over the checked-in m2-tokens.json, so this runs
      // without Macaulay2 and catches a grammar edited in the .json instead of
      // the .in, or a generator that was never re-run.
      const rendered: { [file: string]: string } = await render(readTokens());

      for (const [outfile, contents] of Object.entries(rendered)) {
        const committed = fs.readFileSync(
          path.join(projectRoot, outfile),
          "utf8",
        );
        assert.strictEqual(
          contents,
          committed,
          `${outfile} does not match its template; run "npm run update"`,
        );
      }

      // The files Macaulay2 writes directly are not re-rendered here, but they
      // should still be formatted, or "npm run format" would change them and
      // the up-to-date check in CI would see drift.
      for (const outfile of generatedElsewhere as string[]) {
        const committed = fs.readFileSync(
          path.join(projectRoot, outfile),
          "utf8",
        );
        assert.strictEqual(
          await format(outfile, committed),
          committed,
          `${outfile} is not formatted; run "npm run update"`,
        );
      }
    });
  });
});
