-- A small package with SimpleDoc documentation and tests, for grammar
-- snapshot tests.

newPackage("Example",
    Version => "0.1",
    Date => "December 3, 2026",
    Headline => "an example package",
    Authors => {{Name => "Jane Doe", Email => "jdoe@example.com"}},
    PackageExports => {"Elimination"},
    DebuggingMode => false)

export {"double", "Scale"}

double = method(Options => {Scale => 2})
double ZZ := opts -> n -> opts.Scale * n

beginDocumentation()

doc ///
  Key
    Example
  Headline
    an example package
  Description
    Text
      This package {\bf doubles} numbers, as in $2n$ and $$n + n.$$
      See \url{https://macaulay2.com} and @TO "double"@, but \@ is literal.
      A -- in the middle of prose is not a comment.
    -- A whole line starting with -- is a comment.
    Example
      double 21
  Subnodes
    :Functions
    double
  SeeAlso
    "Macaulay2Doc :: matrix"
///

doc ///
  Key
    double
    (double, ZZ)
    [double, Scale]
  Headline
    double an integer
  Usage
    m = double n
  Inputs
    n:ZZ -- the number to double
    Scale => ZZ -- what to multiply by
  Outputs
    m:ZZ
      twice {\tt n}
  Consequences
    Item
      Nothing is changed.
  Description
    Text
      {\em Doubling} is multiplication by $2$.
    Example
      double(3, Scale => 3)
    Pre
      raw text, where @TO double@ and -- stay literal
    CannedExample
      i1 : double 2

      o1 = 4
  Caveat
    It only accepts integers.
  SeeAlso
    (symbol *, ZZ, ZZ)
///

TEST ///
  assert(double 2 == 4)
  assert(double(2, Scale => 3) === 6)
///

end--

restart
installPackage "Example"
check "Example"
