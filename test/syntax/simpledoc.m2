-- SYNTAX TEST v1 "source.m2" "SimpleDoc tokenization"

-- An unmatched @ runs to the end of the section rather than stopping at the
-- line, which looks wrong until you try it: SimpleDoc itself rejects an
-- unbalanced @, so there is no valid document that renders badly because of
-- it.  Checked against the interpreter, which errors out of SimpleDoc.m2
-- rather than treating the text as prose.

-- SimpleDoc deletes lines matching ^[[:space:]]*-- and only those, so a
-- trailing "-- ..." in prose is literal text.

doc ///
  Key
--^^^ keyword.other.simpledoc.macaulay2
    myFunction
  Inputs
--^^^^^^ keyword.other.simpledoc.macaulay2
    n:ZZ -- number of rows
--  ^ variable.parameter.simpledoc.macaulay2
--    ^^ entity.name.type.macaulay2
--       ^^^^^^^^^^^^^^^^^ comment.line.double-dash.macaulay2
      Note: the matrix is sparse
--    ^^^^ ! variable.parameter.simpledoc.macaulay2
--        ^ ! punctuation.separator.key-value.simpledoc.macaulay2
--              ^^^^^^ ! support.function.macaulay2
    Limit => ZZ
--  ^^^^^ variable.parameter.simpledoc.macaulay2
--        ^^ punctuation.separator.key-value.simpledoc.macaulay2
--           ^^ entity.name.type.macaulay2
  Description
--^^^^^^^^^^^ keyword.other.simpledoc.macaulay2
    Text
--  ^^^^ keyword.other.simpledoc.macaulay2
      Use @TO "matrix"@ -- this dash is prose.
--         ^^ entity.name.type.macaulay2
--                      ^^^^^^^^^^^^^^^^^^^^^^ meta.documentation.simpledoc.macaulay2 ! comment.line.double-dash.macaulay2
      -- but this whole line is a comment
--    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ comment.line.double-dash.macaulay2
      math $x^2$, $$y$$, \(z\), \[w\]
--         ^^^^^ markup.math.inline.simpledoc.macaulay2
--                ^^^^^ markup.math.inline.simpledoc.macaulay2
--                       ^^^^^ markup.math.inline.simpledoc.macaulay2
--                              ^^^^^ markup.math.inline.simpledoc.macaulay2
      $a@TO x@b$
--    ^^ ! markup.math.inline.simpledoc.macaulay2
--       ^^ entity.name.type.macaulay2
--            ^^ ! markup.math.inline.simpledoc.macaulay2
      $a\@b$
--    ^^^^^^ markup.math.inline.simpledoc.macaulay2
      @"coder\@example.com"@ and @x\@y@
--           ^^ string.quoted.double.macaulay2 constant.character.escape.simpledoc.macaulay2
--                         ^ punctuation.definition.embedded.end.macaulay2
--                                 ^^ constant.character.escape.simpledoc.macaulay2
--                                    ^ punctuation.definition.embedded.end.macaulay2
      {\bf a {b} c} d
--               ^^ markup.bold.simpledoc.macaulay2
--                  ^ ! markup.bold.simpledoc.macaulay2
      \url{a{b}c} d
--             ^^ markup.underline.link.simpledoc.macaulay2
--                ^ ! markup.underline.link.simpledoc.macaulay2
    Example
      R = QQ[x]
--        ^^ entity.name.type.macaulay2
    Pre
--  ^^^ keyword.other.simpledoc.macaulay2
      raw @not code@ here
--    ^^^^^^^^^^^^^^^^^^^ meta.documentation.simpledoc.macaulay2 ! meta.embedded.line.macaulay2
  Subnodes
    * someNode
--  ^ punctuation.definition.list.simpledoc.macaulay2
    matrix
--  ^^^^^^ support.function.macaulay2
    *  matrix
--  ^ punctuation.definition.list.simpledoc.macaulay2
--     ^^^^^^ support.function.macaulay2
    >  matrix
--  ^ punctuation.definition.list.simpledoc.macaulay2
--     ^^^^^^ support.function.macaulay2
    > (map, Module, Module)
--  ^ punctuation.definition.list.simpledoc.macaulay2
--     ^^^ support.function.macaulay2
--          ^^^^^^ entity.name.type.macaulay2
    * @TO "matrix"@ and Module
--  ^ punctuation.definition.list.simpledoc.macaulay2
--     ^^ entity.name.type.macaulay2
--                      ^^^^^^ ! entity.name.type.macaulay2
    - free text about Module
--  ^ punctuation.definition.list.simpledoc.macaulay2
--                    ^^^^^^ ! entity.name.type.macaulay2
    :Matrices and Module
--  ^ punctuation.definition.list.simpledoc.macaulay2
--                ^^^^^^ ! entity.name.type.macaulay2
    @TO "matrix"@ with Module
--   ^^ entity.name.type.macaulay2
--                     ^^^^^^ ! entity.name.type.macaulay2
///
