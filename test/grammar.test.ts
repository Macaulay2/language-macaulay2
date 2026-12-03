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

// Both are CommonJS bundles, which Node's ESM loader only exposes as a
// default export.
import oniguruma from "vscode-oniguruma";
import textmate from "vscode-textmate";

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

//
// Tokenizing for real is the only way to test a TextMate grammar: the scopes
// that come out depend on rule ordering, on the rule stack, and on Oniguruma's
// leftmost-first alternation, none of which are visible by reading the JSON.
//
const scopeNames: { [scope: string]: string } = {
  "source.m2": "macaulay2.tmLanguage.json",
  "text.macaulay2.simpledoc": "simpledoc.tmLanguage.json",
};

let registry: textmate.Registry | undefined;

async function tokenize(source: string): Promise<[string, string][]> {
  if (!registry) {
    const wasm = fs.readFileSync(
      path.join(
        projectRoot,
        "node_modules",
        "vscode-oniguruma",
        "release",
        "onig.wasm",
      ),
    );
    await oniguruma.loadWASM(wasm.buffer as ArrayBuffer);
    registry = new textmate.Registry({
      onigLib: Promise.resolve({
        createOnigScanner: (sources) => new oniguruma.OnigScanner(sources),
        createOnigString: (str) => new oniguruma.OnigString(str),
      }),
      loadGrammar: async (scope) =>
        scope in scopeNames
          ? (readGrammar(scopeNames[scope]) as unknown as textmate.IRawGrammar)
          : null,
    });
  }

  const grammar = await registry.loadGrammar("source.m2");
  if (!grammar) throw new Error("could not load source.m2");

  const tokens: [string, string][] = [];
  let ruleStack = textmate.INITIAL;

  for (const line of source.split("\n")) {
    const result = grammar.tokenizeLine(line, ruleStack);
    ruleStack = result.ruleStack;
    for (const token of result.tokens) {
      const text = line.slice(token.startIndex, token.endIndex);
      if (text.trim() === "") continue;
      tokens.push([text, token.scopes[token.scopes.length - 1]]);
    }
  }

  return tokens;
}

/** The innermost scope covering the first occurrence of `text`. */
async function scopeOf(source: string, text: string): Promise<string> {
  const tokens = await tokenize(source);
  const hit = tokens.find(([tokenText]) => tokenText.trim() === text);
  assert.ok(
    hit,
    `no token exactly matching ${JSON.stringify(text)} in:\n` +
      tokens.map(([t, s]) => `  ${JSON.stringify(t)} ${s}`).join("\n"),
  );
  return hit[1];
}

suite("TextMate Grammars", () => {
  test("every grammar is present in syntaxes/", () => {
    assert.deepStrictEqual(grammarFiles, Object.values(scopeNames).sort());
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

  suite("tokenization", () => {
    test("numbers are highlighted", async () => {
      assert.strictEqual(
        await scopeOf("n = 0x1f", "0x1f"),
        "constant.numeric.integer.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("n = 0b1011", "0b1011"),
        "constant.numeric.integer.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("n = 1.5e3", "1.5e3"),
        "constant.numeric.macaulay2",
      );
    });

    test("a range is not swallowed by the float pattern", async () => {
      // Without the (?!\.) guard, "1..5" lexes as the float "1." then ".5".
      const tokens = await tokenize("for i in 1..5 do print i");
      const shapes = tokens
        .filter(([text]) => ["1", "..", "5"].includes(text))
        .map(([text, scope]) => `${text}:${scope}`);

      assert.deepStrictEqual(shapes, [
        "1:constant.numeric.macaulay2",
        "..:keyword.operator.macaulay2",
        "5:constant.numeric.macaulay2",
      ]);
    });

    test("operators are scoped, longest match first", async () => {
      // "==" must not be split into two assignment "=" tokens by the
      // assignment pattern, which is tried first.
      assert.strictEqual(
        await scopeOf("if a == b then c", "=="),
        "keyword.operator.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("n := 1", ":="),
        "keyword.operator.assignment.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("R = QQ", "="),
        "keyword.operator.assignment.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("m = a // b", "//"),
        "keyword.operator.macaulay2",
      );
    });

    test("only real assignments get the assignment scope", async () => {
      // getParsing reports {14, 13, -1} for "->", "=>" and ">>" as well as for
      // the assignments, so classifying on the signature alone painted the
      // option-handling idiom below as an assignment.
      assert.strictEqual(
        await scopeOf("f = opts >> o -> o.Verbose", ">>"),
        "keyword.operator.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("x >>= 2", ">>="),
        "keyword.operator.assignment.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("x <- 2", "<-"),
        "keyword.operator.assignment.macaulay2",
      );
      // These two keep dedicated scopes from patterns ahead of the generated
      // tables, so moving them out of the assignment group changes nothing.
      assert.strictEqual(
        await scopeOf("f = x -> x", "->"),
        "keyword.operator.functionArrow.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("o = new HashTable from {a => 1}", "=>"),
        "keyword.operator.optionArrow.macaulay2",
      );
    });

    test("control keywords are distinguished from functions and types", async () => {
      assert.strictEqual(
        await scopeOf("if x then y", "if"),
        "keyword.control.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("m = matrix {{1}}", "matrix"),
        "support.function.macaulay2",
      );
      assert.strictEqual(
        await scopeOf("R = QQ", "QQ"),
        "entity.name.type.macaulay2",
      );
    });

    test("a double dash inside a string is not a comment", async () => {
      assert.strictEqual(
        await scopeOf('s = "a -- b"', "a -- b"),
        "string.quoted.double.macaulay2",
      );
    });

    test("a bare /// string gets no inner Macaulay2 scopes", async () => {
      const tokens = await tokenize("s = /// matrix -- text ///");
      const inner = tokens.find(([text]) => text.includes("matrix"));
      assert.ok(inner, "expected the raw text to be tokenized");
      assert.strictEqual(inner[1], "string.quoted.other.tripleslash.macaulay2");
    });

    test("//// is an escape, not a terminator", async () => {
      // An even slash run represents literal content and must not end the string.
      const source = "s = /// a //// b /// + 1";

      assert.strictEqual(
        await scopeOf(source, "////"),
        "constant.character.escape.macaulay2",
      );
      assert.strictEqual(
        await scopeOf(source, "b"),
        "string.quoted.other.tripleslash.macaulay2",
      );
      // The string really did end at the third ///, so what follows is code.
      assert.strictEqual(
        await scopeOf(source, "+"),
        "keyword.operator.macaulay2",
      );
    });

    test("empty and slash-suffixed strings leave subsequent code outside the string", async () => {
      for (const prefix of ["s = ", "doc ", "TEST "]) {
        for (const content of ["", "foo", "foo//", "foo////", "foo//////"]) {
          const source = `${prefix}///${content}///; matrix {}\nZZ`;
          assert.strictEqual(
            await scopeOf(source, "matrix"),
            "support.function.macaulay2",
            source,
          );
          assert.strictEqual(
            await scopeOf(source, "ZZ"),
            "entity.name.type.macaulay2",
            source,
          );
        }
      }
    });

    test("even slash runs remain inside a raw string", async () => {
      for (const length of [4, 6, 8, 10]) {
        const slashes = "/".repeat(length);
        const source = `s = ///a ${slashes} b ///; matrix {}`;
        assert.strictEqual(
          await scopeOf(source, slashes),
          "constant.character.escape.macaulay2",
        );
        assert.strictEqual(
          await scopeOf(source, "b"),
          "string.quoted.other.tripleslash.macaulay2",
        );
        assert.strictEqual(
          await scopeOf(source, "matrix"),
          "support.function.macaulay2",
        );
      }
    });

    test("TEST /// holds real Macaulay2 code", async () => {
      assert.strictEqual(
        await scopeOf("TEST /// assert(1 == 1) ///", "assert"),
        "support.function.macaulay2",
      );
    });
  });

  suite("SimpleDoc tokenization", () => {
    const docstring = [
      "doc ///",
      "  Key",
      "    myFunction",
      "  Inputs",
      "    n:ZZ -- number of rows",
      "  Description",
      "    Text",
      '      Use @TO "matrix"@ -- this dash is prose.',
      "      -- but this whole line is a comment",
      "    Example",
      "      R = QQ[x]",
      "    Pre",
      "      raw @not code@ here",
      "  Subnodes",
      "    * someNode",
      "///",
    ].join("\n");

    test("section keywords are scoped", async () => {
      for (const keyword of ["Key", "Inputs", "Description", "Text", "Pre"]) {
        assert.strictEqual(
          await scopeOf(docstring, keyword),
          "keyword.other.simpledoc.macaulay2",
          `${keyword} should be a SimpleDoc keyword`,
        );
      }
    });

    // An unmatched @ runs to the end of the section rather than stopping at the
    // line, which looks wrong until you try it: SimpleDoc itself rejects an
    // unbalanced @, so there is no valid document that renders badly because of
    // it.  Checked against the interpreter, which errors out of
    // SimpleDoc.m2 rather than treating the text as prose.
    test("an @...@ span embeds Macaulay2", async () => {
      assert.strictEqual(
        await scopeOf(docstring, "TO"),
        "entity.name.type.macaulay2",
      );
    });

    test("Example bodies are Macaulay2 code", async () => {
      assert.strictEqual(
        await scopeOf(docstring, "QQ"),
        "entity.name.type.macaulay2",
      );
    });

    test("only a whole-line double dash is a comment", async () => {
      // SimpleDoc deletes lines matching ^[[:space:]]*-- and only those, so a
      // trailing "-- ..." in prose is literal text.
      assert.strictEqual(
        await scopeOf(docstring, "-- but this whole line is a comment"),
        "comment.line.double-dash.macaulay2",
      );

      const tokens = await tokenize(docstring);
      const prose = tokens.find(([text]) =>
        text.includes("this dash is prose"),
      );
      assert.ok(prose, "expected the prose tail to be tokenized");
      assert.strictEqual(prose[1], "meta.documentation.simpledoc.macaulay2");
    });

    test("item heads split into name, separator and type", async () => {
      assert.strictEqual(
        await scopeOf(docstring, "n"),
        "variable.parameter.simpledoc.macaulay2",
      );
      assert.strictEqual(
        await scopeOf(docstring, "ZZ"),
        "entity.name.type.macaulay2",
      );
      assert.strictEqual(
        await scopeOf(docstring, "-- number of rows"),
        "comment.line.double-dash.macaulay2",
      );
    });

    test("verbatim sections do not treat @...@ as code", async () => {
      const tokens = await tokenize(docstring);
      const verbatim = tokens.find(([text]) => text.includes("raw @not code@"));
      assert.ok(verbatim, "expected the Pre body to be one raw token");
      assert.strictEqual(verbatim[1], "meta.documentation.simpledoc.macaulay2");
    });

    test("menu entry prefixes are scoped", async () => {
      assert.strictEqual(
        await scopeOf(docstring, "*"),
        "punctuation.definition.list.simpledoc.macaulay2",
      );
    });
  });
});
