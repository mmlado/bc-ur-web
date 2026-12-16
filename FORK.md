# @ngraveio/bc-ur 1.1.13, hardened against crafted parts

This branch starts at the `release` branch of ngraveio/bc-ur, the source of the published 1.1.13.

The first commit limits the work a crafted part can cause. Parts are mixed from the same fragments
as before, and a message needs the same parts as before.

- `FountainEncoderPart.fromCBOR` reads its five items itself. cbor-sync runs the length an array or
  a map declares before it looks at the data.
- `URDecoder` throws on a part that declares more than 10,000 parts. The third argument of its
  constructor sets another limit.
- A mixed part draws only the fragments it was mixed from, the degree table is built once for a
  message, the random numbers come without big integers, and a set of fragment indexes is a bit set.
- The bytes of a mixed part are worked out once the decoder needs them, on 32-bit words. A part that
  brings nothing new is dropped without that work.
- `jsbi` is no longer a dependency.

What it leaves open:

- Parts already received can leave work for a later one. After 10,000 parts of 2,100 bytes, one
  crafted part took 0.8 s on a desktop without a JIT. 1.1.13 takes 3.1 s for it and 1.6 s or more
  for each of the six parts that set it up.
- The decoder keeps every mixed part it cannot use yet, as 1.1.13 does, so a code that never
  completes takes about 4 KB more for each part of 2,100 bytes. There is no cap, because a genuine
  code needs the room: a scan that missed the first 1,000 parts of a message of 1,000 fragments kept
  up to 2,847 mixed and simple parts.
- `UR.decodeCBOR` still hands its input to cbor-sync.

The second commit is what an install from git needs: `dist`, built by `tsc` from the versions in
`yarn.lock`, and a `package.json` without the `build` and `prepublish` scripts. npm installs the
development dependencies of a git package that has a `build` script, and would then run
`prepublish`, which needs yarn.

The package stays at 1.1.13 under MIT.
