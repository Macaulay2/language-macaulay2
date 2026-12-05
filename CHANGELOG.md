# Changelog

## 1.0.1

#### Fixed

- Allow extra spaces after `* ` or `> ` in SimpleDoc menu entries
- Highlight `\@` as an escape inside SimpleDoc `@...@` expressions, not
  only in prose

## 1.0.0

#### Added

- Add a grammar for SimpleDoc (`text.macaulay2.simpledoc`) and use it in
  `doc /// ... ///` blocks
- Highlight all of Macaulay2's operators, numbers, string escapes, and
  Unicode aliases
- Highlight a `#!` line at the start of a file as a comment

#### Changed

- Replace the grammar with the TextMate grammar from
  [vscode-macaulay2](https://github.com/Macaulay2/vscode-macaulay2)
- Update the symbols to Macaulay2 1.26.11

#### Fixed

- Fix comment toggling, which the scope rename in 0.1.4 broke

## 0.1.4

#### Added

- Add `-* ... *-` block comments and `/// ... ///` strings
- Highlight `*` as an arithmetic operator

#### Changed

- Rename the grammar's scope from `source.macaulay2` to `source.m2`
- Highlight `and`, `not`, and `or` as operators and the other keywords as
  control keywords
- Update the symbols to the current Macaulay2

## 0.1.3

#### Added

- Add comment toggling in settings

## 0.1.2

#### Fixed

- Remove the include of the undefined `#test` rule

## 0.1.1

#### Changed

- Format grammar regular expressions with free spacing

## 0.1.0

#### Fixed

- Remove the stray newline that ended the symbol patterns

## 0.0.0 - First Release

- Add basic keyword and comment support
