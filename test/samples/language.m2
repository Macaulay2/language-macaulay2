-- Core Macaulay2 syntax, for grammar snapshot tests.

-* A block comment,
   spanning lines. *-

-- Numbers
n = 42
h = 0x1F + 0o17 + 0b1011
x = 3.14159
y = 1.5e-3 + .25 + 2.
z = 1.0p100e10
r = toList(1..5) | toList(0..<3)

-- Strings
s = "a string with \"escapes\" and \t a -- that is not a comment"
t = ///a raw string, where "quotes" and \ are literal///
u = ///an even run //// of slashes is an escape///
v = ///spanning
lines///

-- Assignment and other operators
R = QQ[a, b, c, Degrees => {1, 2, 3}]
I := ideal(a^2 - b, b^3 - c^2)
x += 1
c <- 5
f = (p, q) -> p * q + p // q - p % q
g = opts >> o -> o.Verbose
isSubset(I, I) and a != b or not (a == b)
M = matrix {{a, b}, {c, a}} ** id_(R^2)
L = {1, 2, 3} | {4} ? set {5}

-- Control flow
for i from 1 to 10 when i < 5 list i^2
for i in {1, 2, 3} do print i
while n > 0 do n = n // 2
if n === 0 then "zero" else if n =!= 1 then "other" else "one"
try error "oops" else null
scan(3, i -> if odd i then continue else break)
m = new MutableHashTable from {"key" => 1}
local w; global unused

-- Types, functions, and constants
F = map(R, R, {b, a, c})
k = ZZ/101
S = k[x_0..x_3, MonomialOrder => Lex]
gens gb ideal(x_0 * x_1, x_2^2)
true and false or null === null
pi + ii + infinity
