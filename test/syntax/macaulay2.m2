-- SYNTAX TEST v1 "source.m2" "Macaulay2 tokenization"

-- Numbers are highlighted.
n = 0x1f
--  ^^^^ constant.numeric.integer.macaulay2
n = 0b1011
--  ^^^^^^ constant.numeric.integer.macaulay2
n = 1.5e3
--  ^^^^^ constant.numeric.macaulay2
y = x.5
--   ^^ constant.numeric.macaulay2
y = x1.5
--   ^ ! constant.numeric.macaulay2
--    ^^ constant.numeric.macaulay2
y = x.z
--   ^ keyword.operator.macaulay2

-- A range is not swallowed by the float pattern.  Without the (?!\.) guard,
-- "1..5" lexes as the float "1." then ".5".
for i in 1..5 do print i
--       ^ constant.numeric.macaulay2
--        ^^ keyword.operator.macaulay2
--          ^ constant.numeric.macaulay2

-- Operators are scoped, longest match first.  "==" must not be split into two
-- assignment "=" tokens by the assignment pattern, which is tried first.
if a == b then c
--   ^^ keyword.operator.macaulay2 ! keyword.operator.assignment.macaulay2
n := 1
--^^ keyword.operator.assignment.macaulay2
R = QQ
--^ keyword.operator.assignment.macaulay2
m = a // b
--    ^^ keyword.operator.macaulay2 ! comment.line.double-dash.macaulay2
L = <|a, b|>
--  ^^ punctuation.section.brackets.begin.macaulay2 ! keyword.operator.macaulay2
--        ^^ punctuation.section.brackets.end.macaulay2 ! keyword.operator.macaulay2
y = f(x, L#0)
--   ^ punctuation.section.parens.begin.macaulay2
--          ^ punctuation.section.parens.end.macaulay2
y = L_{0, 1}
--    ^ punctuation.section.braces.begin.macaulay2
--         ^ punctuation.section.braces.end.macaulay2
y = M^[0]
--    ^ punctuation.section.brackets.begin.macaulay2
--      ^ punctuation.section.brackets.end.macaulay2
y = f(*)
--   ^^^ keyword.operator.macaulay2 ! punctuation.section.parens.begin.macaulay2 punctuation.section.parens.end.macaulay2

-- Only real assignments get the assignment scope.  getParsing reports
-- {14, 13, -1} for "->", "=>" and ">>" as well as for the assignments, so
-- classifying on the signature alone painted the option-handling idiom below
-- as an assignment.
f = opts >> o -> o.Verbose
--       ^^ keyword.operator.macaulay2 ! keyword.operator.assignment.macaulay2
x >>= 2
--^^^ keyword.operator.assignment.macaulay2
x <- 2
--^^ keyword.operator.assignment.macaulay2
-- These two keep dedicated scopes from patterns ahead of the generated tables,
-- so moving them out of the assignment group changes nothing.
f = x -> x
--    ^^ keyword.operator.functionArrow.macaulay2
o = new HashTable from {a => 1}
--                        ^^ keyword.operator.optionArrow.macaulay2

-- Control keywords are distinguished from functions and types.
if x then y
-- <-- keyword.control.macaulay2
m = matrix {{1}}
--  ^^^^^^ support.function.macaulay2
R = QQ
--  ^^ entity.name.type.macaulay2

x = 1_ZZ
--    ^^ entity.name.type.macaulay2
y = x_ideal
--    ^^^^^ support.function.macaulay2
y = x∈ZZ
--    ^^ entity.name.type.macaulay2
y = ideal'
--  ^^^^^^ ! support.function.macaulay2
y = x'if
--    ^^ ! keyword.control.macaulay2
y = x$if
--    ^^ ! keyword.control.macaulay2
y = αZZ
--   ^^ ! entity.name.type.macaulay2
y = α1
--   ^ ! constant.numeric.macaulay2

f = x → x
--    ^ keyword.operator.functionArrow.macaulay2
o = {a ⇒ 1}
--     ^ keyword.operator.optionArrow.macaulay2
x ← 2
--^ keyword.operator.assignment.macaulay2
M = A ⊗ B ⊕ C
--    ^ keyword.operator.macaulay2
--        ^ keyword.operator.macaulay2
if a ≤ b ∧ c ≠ d then e
--   ^ keyword.operator.macaulay2
--       ^ keyword.control.macaulay2
--           ^ keyword.operator.macaulay2
R = ℚ[x]
--  ^ entity.name.type.macaulay2
s = ∑ L
--  ^ support.function.macaulay2
t = ∞
--  ^ constant.language.macaulay2

-- A double dash inside a string is not a comment.
s = "a -- b"
--   ^^^^^^ string.quoted.double.macaulay2 ! comment.line.double-dash.macaulay2

s = "\x41\101\q\x4\u00e9\n\""
--   ^^^^ constant.character.escape.macaulay2
--       ^^^^ constant.character.escape.macaulay2
--           ^^ invalid.illegal.unrecognized-escape.macaulay2
--             ^^ invalid.illegal.unrecognized-escape.macaulay2
--               ^ string.quoted.double.macaulay2 ! constant.character.escape.macaulay2
--                ^^^^^^ constant.character.escape.macaulay2
--                      ^^^^ constant.character.escape.macaulay2
--                          ^ string.quoted.double.macaulay2 ! constant.character.escape.macaulay2

-- \@ is only an escape in a SimpleDoc @...@ expression.
s = "a\@b"
--    ^^ invalid.illegal.unrecognized-escape.macaulay2

-- A bare /// string gets no inner Macaulay2 scopes.
s = /// matrix -- text ///
--     ^^^^^^^^^^^^^^^^ string.quoted.other.tripleslash.macaulay2 ! support.function.macaulay2 comment.line.double-dash.macaulay2

-- //// is an escape, not a terminator: an even slash run represents literal
-- content and must not end the string.  The string really does end at the
-- third ///, so what follows is code.
s = /// a //// b /// + 1
--        ^^^^ constant.character.escape.macaulay2
--             ^ string.quoted.other.tripleslash.macaulay2
--                   ^ keyword.operator.macaulay2 ! string.quoted.other.tripleslash.macaulay2

-- Empty and slash-suffixed strings leave subsequent code outside the string.
s = //////; matrix {}
--          ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///foo///; matrix {}
--             ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///foo/////; matrix {}
--               ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///foo///////; matrix {}
--                 ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///foo/////////; matrix {}
--                   ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! string.quoted.other.tripleslash.macaulay2
doc //////; matrix {}
--          ^^^^^^ support.function.macaulay2 ! meta.documentation.simpledoc.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.documentation.simpledoc.macaulay2
doc ///foo///; matrix {}
--             ^^^^^^ support.function.macaulay2 ! meta.documentation.simpledoc.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.documentation.simpledoc.macaulay2
doc ///foo/////; matrix {}
--               ^^^^^^ support.function.macaulay2 ! meta.documentation.simpledoc.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.documentation.simpledoc.macaulay2
doc ///foo///////; matrix {}
--                 ^^^^^^ support.function.macaulay2 ! meta.documentation.simpledoc.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.documentation.simpledoc.macaulay2
doc ///foo/////////; matrix {}
--                   ^^^^^^ support.function.macaulay2 ! meta.documentation.simpledoc.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.documentation.simpledoc.macaulay2
TEST //////; matrix {}
--           ^^^^^^ support.function.macaulay2 ! meta.test.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.test.macaulay2
TEST ///foo///; matrix {}
--              ^^^^^^ support.function.macaulay2 ! meta.test.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.test.macaulay2
TEST ///foo/////; matrix {}
--                ^^^^^^ support.function.macaulay2 ! meta.test.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.test.macaulay2
TEST ///foo///////; matrix {}
--                  ^^^^^^ support.function.macaulay2 ! meta.test.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.test.macaulay2
TEST ///foo/////////; matrix {}
--                    ^^^^^^ support.function.macaulay2 ! meta.test.macaulay2
ZZ
-- <-- entity.name.type.macaulay2 ! meta.test.macaulay2

-- Even slash runs remain inside a raw string.
s = ///a //// b ///; matrix {}
--       ^^^^ constant.character.escape.macaulay2
--            ^ string.quoted.other.tripleslash.macaulay2
--                   ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///a ////// b ///; matrix {}
--       ^^^^^^ constant.character.escape.macaulay2
--              ^ string.quoted.other.tripleslash.macaulay2
--                     ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///a //////// b ///; matrix {}
--       ^^^^^^^^ constant.character.escape.macaulay2
--                ^ string.quoted.other.tripleslash.macaulay2
--                       ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2
s = ///a ////////// b ///; matrix {}
--       ^^^^^^^^^^ constant.character.escape.macaulay2
--                  ^ string.quoted.other.tripleslash.macaulay2
--                         ^^^^^^ support.function.macaulay2 ! string.quoted.other.tripleslash.macaulay2

-- TEST /// holds real Macaulay2 code.
TEST /// assert(1 == 1) ///
--       ^^^^^^ support.function.macaulay2
