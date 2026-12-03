//
// Checks that Pulsar loads the package.  How the grammars highlight Macaulay2
// is tested in test/, so this only covers what is particular to Pulsar: where
// it finds the grammars and the settings in settings/.
//
// Run with "npm run test:pulsar".
//

describe("language-macaulay2", () => {
  let pack;

  beforeEach(() => {
    waitsForPromise(() =>
      atom.packages.activatePackage("language-macaulay2").then((p) => {
        pack = p;
      }),
    );
  });

  it("loads both grammars and nothing else", () => {
    // The .json.in templates sit beside the grammars in grammars/.
    expect(pack.grammars.map((grammar) => grammar.scopeName).sort()).toEqual([
      "source.m2",
      "text.macaulay2.simpledoc",
    ]);
  });

  it("uses the Macaulay2 grammar for .m2 files", () => {
    expect(atom.grammars.selectGrammar("example.m2").scopeName).toBe(
      "source.m2",
    );
  });

  it("highlights SimpleDoc inside doc blocks", () => {
    const grammar = atom.grammars.grammarForScopeName("source.m2");
    const lines = grammar.tokenizeLines("doc ///\nKey\n  foo\n///");
    const key = lines[1].find((token) => token.value === "Key");
    expect(key.scopes).toContain("keyword.other.simpledoc.macaulay2");
  });

  it("toggles line comments with --", () => {
    waitsForPromise(() =>
      atom.workspace.open("example.m2").then((editor) => {
        editor.setText("x = 1");
        editor.toggleLineCommentsInSelection();
        expect(editor.getText()).toBe("-- x = 1");
      }),
    );
  });
});
