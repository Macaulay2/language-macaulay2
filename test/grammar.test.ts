//
// Validation for the TextMate grammars in syntaxes/.
//
// These grammars are generated (see generate-grammar.m2).  Every regex has to
// be valid Oniguruma, the engine TextMate grammars are written for, and PCRE,
// which Linguist compiles them with.  The linguist job in the GitHub Actions
// workflow checks PCRE.
//
// They are also kept valid as JavaScript RegExps, so that tools that compile
// the patterns with JavaScript's own engine, such as the webview REPL
// highlighter in vscode-macaulay2, could use them too.  That rules out POSIX
// classes such as [[:alpha:]], \h, and inline (?x) flags.  The tests below
// check that.
//

import * as assert from "assert";
import * as fs from "fs";
import * as path from "path";

import {
  render,
  readTokens,
  format,
  generatedElsewhere,
} from "../scripts/generate-syntax.js";

const projectRoot = path.resolve(import.meta.dirname, "..");
const syntaxesDir = path.join(projectRoot, "syntaxes");

interface TextMatePattern {
  name?: string;
  match?: string;
  begin?: string;
  end?: string;
  while?: string;
  patterns?: TextMatePattern[];
  repository?: { [key: string]: TextMatePattern };
  [key: string]: unknown;
}

const regexKeys = ["match", "begin", "end", "while"] as const;

function readGrammar(file: string): TextMatePattern {
  return JSON.parse(fs.readFileSync(path.join(syntaxesDir, file), "utf8"));
}

/** Every regex in the grammar, paired with a path describing where it lives. */
function collectRegexes(node: unknown, where: string): [string, string][] {
  const found: [string, string][] = [];

  if (Array.isArray(node)) {
    node.forEach((child, index) =>
      found.push(...collectRegexes(child, `${where}[${index}]`)),
    );
    return found;
  }

  if (node === null || typeof node !== "object") return found;

  for (const [key, value] of Object.entries(node)) {
    if (
      (regexKeys as readonly string[]).includes(key) &&
      typeof value === "string"
    ) {
      found.push([value, `${where}.${key}`]);
    } else {
      found.push(...collectRegexes(value, `${where}.${key}`));
    }
  }

  return found;
}

//
// Every .json file in syntaxes/, because that is what Linguist loads as a
// grammar.  The .in templates are not grammars and are left out.
//
const grammarFiles: string[] = fs
  .readdirSync(syntaxesDir)
  .filter((file) => file.endsWith(".json"))
  .sort();

suite("TextMate Grammars", () => {
  test("every grammar is present in syntaxes/", () => {
    assert.deepStrictEqual(grammarFiles, [
      "macaulay2.tmLanguage.json",
      "simpledoc.tmLanguage.json",
    ]);
  });

  grammarFiles.forEach((file) => {
    suite(file, () => {
      test("is valid JSON with a scopeName", () => {
        const grammar = readGrammar(file);
        assert.strictEqual(typeof grammar.scopeName, "string");
      });

      test("every pattern compiles as a JavaScript RegExp", () => {
        const grammar = readGrammar(file);
        const failures: string[] = [];

        collectRegexes(grammar, file).forEach(([source, where]) => {
          try {
            new RegExp(source);
          } catch (err) {
            failures.push(`${where}: ${source} -- ${(err as Error).message}`);
          }
        });

        assert.deepStrictEqual(
          failures,
          [],
          `patterns that do not compile:\n${failures.join("\n")}`,
        );
      });

      test("has no unsubstituted generator placeholders", () => {
        const raw = fs.readFileSync(path.join(syntaxesDir, file), "utf8");
        const leftover = raw.match(/@[A-Z0-9_]+@/g);
        assert.strictEqual(
          leftover,
          null,
          `run "npm run update"; leftover placeholders: ${leftover?.join(", ")}`,
        );
      });

      test("every pattern is reachable from the root or an include", () => {
        const grammar = readGrammar(file);
        const repository = grammar.repository ?? {};
        const raw = fs.readFileSync(path.join(syntaxesDir, file), "utf8");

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
