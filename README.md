Macaulay2 TextMate grammars
===========================

This repository holds the TextMate grammars for the Macaulay2 language:

- `grammars/macaulay2.tmLanguage.json` (scope `source.m2`), for `.m2` files.
- `grammars/simpledoc.tmLanguage.json` (scope `text.macaulay2.simpledoc`), for
  [SimpleDoc](https://macaulay2.com/doc/Macaulay2/share/doc/Macaulay2/SimpleDoc/html/)
  docstrings. The Macaulay2 grammar includes it inside `doc /// ... ///`
  blocks.

[Linguist](https://github.com/github-linguist/linguist) uses them for
highlighting Macaulay2 sources on GitHub.

The repository is also a [Pulsar](https://pulsar-edit.dev/) package; see
[below](#using-the-grammars-in-pulsar).

The main repository for the Macaulay2 language is located at [https://github.com/Macaulay2/M2](https://github.com/Macaulay2/M2). Resources about the language can be found at [https://macaulay2.com](https://macaulay2.com/).

## Using the grammars in Pulsar

This version of the package isn't in Pulsar's package registry, so install
it from GitHub:

    pulsar -p install Macaulay2/language-macaulay2

To update to the latest commit, run

    pulsar -p upgrade language-macaulay2

## Updating the grammars

The grammars are generated, so don't edit the `.json` files directly. Edit
the `.in` templates in `grammars/` instead, then run

    npm install
    npm run update

This needs Macaulay2 on your `PATH`. `generate-grammar.m2` writes the
symbols, operators, and SimpleDoc keywords it knows about to `m2-tokens.json`,
and `scripts/generate-syntax.js` expands the templates from that file.

Run the tests with `npm test`. They need Node.js 22.18 or later. They
include scope assertions in `test/syntax/`, written in
[textmate-grammar-test](https://github.com/serkonda7/textmate-grammar-test)'s
format, and snapshots of how the samples in `test/samples/` are highlighted. If
a change to the grammars is meant to change those, update the snapshots with
`npm run test:snapshots -- --updateSnapshot` and review the diff.

The specs in `spec/` check that [Pulsar](https://pulsar-edit.dev/) loads the
package. Run them with `npm run test:pulsar`, which needs Pulsar installed.

## History

This project began in 2017 as
[marks1024](https://github.com/marks1024)'s Atom package for Macaulay2, and
its grammar became the one Linguist uses for Macaulay2 on GitHub. Mahrud
Sayrafi moved it to the Macaulay2 organization in 2020 and kept the grammar
up to date with each Macaulay2 release. In 2026 the grammar was replaced by
the more complete grammars from the
[VS Code extension](https://github.com/Macaulay2/vscode-macaulay2), written
by Corey Harris, John Cobb, and Doug Torrance, along with their generator and
tests, and the Atom package became a Pulsar package.

## Contributing

Contributions are welcome. Open an issue if you notice a bug. To make a contribution fork this repository and open a pull request.
