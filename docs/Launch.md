# Emogotchi on Monad

[Back to the game](../README.md) · [Mainnet contracts](#contracts-monad-mainnet) · [Transactions](#transactions) · [Timeline](#timeline)

Emogotchi entered Metropolis in **Track 03, Social, Attention & Culture**. The September and October records below document the original release. For changes since then, see the [changelog](../CHANGELOG.md).

[![Watch the original demo on YouTube, 2 minutes 58 seconds](demo-cover.png)](https://youtu.be/CiL8blAMIZs)

## How it uses Monad, and why Monad

The six collections run on chain ID 143. Each pet is an ERC-721 token. The contracts generate the portrait as an SVG and store care timestamps, names and lifetime records. Transferring a pet moves that history with it.

The web app reads through viem, batches calls with Multicall3 and uses passkeys, injected wallets or WalletConnect for transactions. The API Worker indexes events through Envio HyperSync. Emotown replays care in the street. Fight Club uses Pyth Entropy. A separate transaction converts the share of eligible payments reserved by the contracts into $EMO and burns it.

All 19 contracts below were verified on Sourcify at launch.

### Contracts (Monad mainnet)

| Contract | Address |
|---|---|
| Emogotchi (the cats, ERC-721) | [`0xC0A0808cbAF507b80df92b22feD8D3810eAB45d5`](https://monadscan.com/address/0xC0A0808cbAF507b80df92b22feD8D3810eAB45d5) |
| EmogotchiDrop (the cats' only minter: airdrop and allowlist claim) | [`0x84C44C53C6c130D25242d9aA1e6f491A812b5F22`](https://monadscan.com/address/0x84C44C53C6c130D25242d9aA1e6f491A812b5F22) |
| Inversegotchi (inversebrah) | [`0xB841cc9A4058345cc0B5913F9e966F0C06ab49c6`](https://monadscan.com/address/0xB841cc9A4058345cc0B5913F9e966F0C06ab49c6) |
| Tung Tung Tung Sahuragotchi | [`0xc7969C5df0353e4E65B54e3587bD0CaB5d1aF4c7`](https://monadscan.com/address/0xc7969C5df0353e4E65B54e3587bD0CaB5d1aF4c7) |
| Thiccumsgotchi | [`0xbB2E3dd43350744F9764329c2C7A2CE87D9889Ec`](https://monadscan.com/address/0xbB2E3dd43350744F9764329c2C7A2CE87D9889Ec) |
| r3tardgotchi | [`0x41841b6F2F1750AB32C86C25aB2816F4996bf41e`](https://monadscan.com/address/0x41841b6F2F1750AB32C86C25aB2816F4996bf41e) |
| Emonadgotchi | [`0xcD4BF1Ea169703f810dA87680a1B8FdA64adcdF7`](https://monadscan.com/address/0xcD4BF1Ea169703f810dA87680a1B8FdA64adcdF7) |
| EmogotchiItems (the item shop, ERC-1155) | [`0x09b0CD33E1a4905265A12BD10989F5C29d3b1B91`](https://monadscan.com/address/0x09b0CD33E1a4905265A12BD10989F5C29d3b1B91) |
| FightClub | [`0x996b7Af41570a6eAd15d2749B718edD4C138cE06`](https://monadscan.com/address/0x996b7Af41570a6eAd15d2749B718edD4C138cE06) |
| Art: cat / inversebrah / Sahur | [`0x0cbdEAaE8Bb4c706156e0513127D1822834e660C`](https://monadscan.com/address/0x0cbdEAaE8Bb4c706156e0513127D1822834e660C) / [`0xD0F03e8Fb11cea4D53E0635c064c56dCf9906518`](https://monadscan.com/address/0xD0F03e8Fb11cea4D53E0635c064c56dCf9906518) / [`0x9a73BC05d448Ba846693Aa7B71B334EBD48CF2a9`](https://monadscan.com/address/0x9a73BC05d448Ba846693Aa7B71B334EBD48CF2a9) |
| Art: Thiccums / r3tard / Emonad | [`0xBf36394F4345A2c450fEbAa8A83B54a9C5214025`](https://monadscan.com/address/0xBf36394F4345A2c450fEbAa8A83B54a9C5214025) / [`0x5Fd03A7dd3Cbc19ba3D4eD9deF027ea3B12922eb`](https://monadscan.com/address/0x5Fd03A7dd3Cbc19ba3D4eD9deF027ea3B12922eb) / [`0xfF5d44611A37265597Be2D178dDD6D656106682A`](https://monadscan.com/address/0xfF5d44611A37265597Be2D178dDD6D656106682A) |
| Item gates: NamedCatGate / AnyPetGate | [`0xf376b47c00Cb3C70Fbc6F6F3924e8A43Aa97817F`](https://monadscan.com/address/0xf376b47c00Cb3C70Fbc6F6F3924e8A43Aa97817F) / [`0x2CC30bc5d0470c8a9Df554204f2fb54174467AE5`](https://monadscan.com/address/0x2CC30bc5d0470c8a9Df554204f2fb54174467AE5) |
| Item gates: NamedPetGate / HoldsGate | [`0x0f7f0AEA1A748f4e521eFC874FBa2e5Bd6F0B515`](https://monadscan.com/address/0x0f7f0AEA1A748f4e521eFC874FBa2e5Bd6F0B515) / [`0x5F40c3609A158d9BF1bBbC17718C0790909549A6`](https://monadscan.com/address/0x5F40c3609A158d9BF1bBbC17718C0790909549A6) |

The game contracts have no owner, no pause, no upgrade and no withdraw. MON can leave a game only two ways: to the
$EMO burn, or to its fixed treasury and team addresses through the public `sweep()`.

### Transactions

| What | Transaction |
|---|---|
| Emogotchi (cats) deployed | [`0x46eee792…4e5eb727`](https://monadscan.com/tx/0x46eee792eda62f52c8cb96af0f453ad9eb3ea86d250bfb2732ea83c14e5eb727) |
| EmogotchiDrop deployed | [`0xdce6b963…3543dd7c`](https://monadscan.com/tx/0xdce6b9637e68ff837c7d1e2605bb19ad523e616ab7a6ab5b4e4b13e63543dd7c) |
| Cat art deployed | [`0x01e4d27c…e3d38ba0`](https://monadscan.com/tx/0x01e4d27c5d0f34fe3df2909dd182d3ac69affa1d9b28b7a288801787e3d38ba0) |
| Inversegotchi deployed | [`0xbaa6e839…8a11b70e`](https://monadscan.com/tx/0xbaa6e83905ced9fa862ac83e7bf42bcbff87163732b6246dc5f7fd5c8a11b70e) |
| Sahuragotchi deployed | [`0x87466265…21b258ca`](https://monadscan.com/tx/0x874662659a7c94b4f89c8e5fa9f890243cdc998d9a1f4cd0aa28f58021b258ca) |
| Thiccumsgotchi deployed | [`0xf6ec45ae…91a9b561`](https://monadscan.com/tx/0xf6ec45ae1a291af50ff1f81a106498ddd32518cbe6c21011180f6b0b91a9b561) |
| r3tardgotchi deployed | [`0xc27fc967…ceffd2a7`](https://monadscan.com/tx/0xc27fc9672a0bdff27d660034361a0ce8b1f44b86da61c77db2fc3c1dceffd2a7) |
| Emonadgotchi deployed | [`0x729cc6c8…d9fb492b`](https://monadscan.com/tx/0x729cc6c80416d366348c774761c2879b1ea4645e4b64917fdd6b1023d9fb492b) |
| EmogotchiItems deployed | [`0x69289dbb…0ff3a925`](https://monadscan.com/tx/0x69289dbb60cea28519b27e201f9d7dd988d00db0d2da2c99d21aedab0ff3a925) |
| FightClub deployed | [`0x187a3a1c…3abc3e47`](https://monadscan.com/tx/0x187a3a1c38efd497cd200e801ac1e2e23cde20901c611abbdedc687a3abc3e47) |
| NamedPetGate deployed | [`0x967a9b9f…60250631`](https://monadscan.com/tx/0x967a9b9f70b36e4c1038f3fa0c47fea67c32698a1a8e56ef929cef4360250631) |
| HoldsGate deployed | [`0x7d86bd7f…0da8eab6`](https://monadscan.com/tx/0x7d86bd7ff8d44caa82bf6dfdf3894bdd1b190bafb02bd83968c642580da8eab6) |
| A player caring for their pets (`care(ids, actions)` on Inversegotchi) | [`0x341f3d78…a2dbfd1d`](https://monadscan.com/tx/0x341f3d78e88507404b42022ecb72181f62e5cf94d2185911eb0d2c36a2dbfd1d) |
| The demo video's new passkey account minting Emonadgotchi #47 | [`0x7aa69fb4…ab15c891`](https://monadscan.com/tx/0x7aa69fb4782833617da2a7ec2bbff5e1bc08b0b731acdd8345fdbf90ab15c891) |
| The same account feeding him (gas only) | [`0xe4b12371…0ff9a403`](https://monadscan.com/tx/0xe4b12371f52eac38b0a36f1089fa6c3ca0264af96f40d7c3259650200ff9a403) |

## Built during the hackathon

The original game was built during the Metropolis hackathon period, and every contract was deployed in that window (the
first on 2026-09-15). Code from elsewhere is listed under Attribution.

Source commits were batched. The work from September 20 through October 5 was committed together on October 6. The dates below use mainnet transaction timestamps and the project’s private deployment log.

### Timeline

| Date (UTC) | Shipped | Proof |
|---|---|---|
| 2026-09-15 | Emogotchi and the Drop deployed, 82,423 cats airdropped, the site live | [tx](https://monadscan.com/tx/0x46eee792eda62f52c8cb96af0f453ad9eb3ea86d250bfb2732ea83c14e5eb727) |
| 2026-09-17 | The item shop (ERC-1155) and its first items | [tx](https://monadscan.com/tx/0x69289dbb60cea28519b27e201f9d7dd988d00db0d2da2c99d21aedab0ff3a925) |
| 2026-09-18 | inversebrah, the second pet (free mint, stunts) | [tx](https://monadscan.com/tx/0xbaa6e83905ced9fa862ac83e7bf42bcbff87163732b6246dc5f7fd5c8a11b70e) |
| 2026-09-19 | The stats page and per-pet link previews | Site deployment log |
| 2026-09-20 | Passkey accounts (mera), live for everyone | Site deployment log |
| 2026-09-21 | The starter gas drip and referrals | Site deployment log |
| 2026-09-24 | The Halloween outfits and NamedPetGate | [tx](https://monadscan.com/tx/0x967a9b9f70b36e4c1038f3fa0c47fea67c32698a1a8e56ef929cef4360250631) |
| 2026-09-25 | Tung Tung Tung Sahur, the third pet, and the Backrooms room | [tx](https://monadscan.com/tx/0x874662659a7c94b4f89c8e5fa9f890243cdc998d9a1f4cd0aa28f58021b258ca) |
| 2026-09-27 | Emotown, with sign-in, chat, profiles, follows and DMs | Site deployment log |
| 2026-09-28 | The Jewish pack and the Habibi pack (items 8 to 17); the site moved to Cloudflare | [tx](https://monadscan.com/tx/0x83ee4c76eda5f2d88b8db464fabfec1e6f76e805c5ec9a1de2baafd5e7253a0f), [tx](https://monadscan.com/tx/0x1b45ab6cbe932f07fabefe6b35bd7a92c4b531b38e024f209b031bcfe541cf91) |
| 2026-09-29 | Thiccums, the fourth pet | [tx](https://monadscan.com/tx/0xf6ec45ae1a291af50ff1f81a106498ddd32518cbe6c21011180f6b0b91a9b561) |
| 2026-09-30 | Fight Club (Pyth Entropy); top-ups from other chains (Relay) | [tx](https://monadscan.com/tx/0x187a3a1c38efd497cd200e801ac1e2e23cde20901c611abbdedc687a3abc3e47) |
| 2026-10-01 | Push notifications and the home-screen app; the incremental index | Site deployment log |
| 2026-10-02 | r3tardgotchi, the fifth pet; sound across the site | [tx](https://monadscan.com/tx/0xc27fc9672a0bdff27d660034361a0ce8b1f44b86da61c77db2fc3c1dceffd2a7) |
| 2026-10-04 | The emo pack (items 18 to 31) and HoldsGate | [tx](https://monadscan.com/tx/0x7d86bd7ff8d44caa82bf6dfdf3894bdd1b190bafb02bd83968c642580da8eab6) |
| 2026-10-05 | Emonadgotchi, the sixth pet | [tx](https://monadscan.com/tx/0x729cc6c80416d366348c774761c2879b1ea4645e4b64917fdd6b1023d9fb492b) |
| 2026-10-06 | The demo video: a new passkey account mints and feeds Emonad #47 | [tx](https://monadscan.com/tx/0x7aa69fb4782833617da2a7ec2bbff5e1bc08b0b731acdd8345fdbf90ab15c891) |

## AI tools

This project was built with **Claude Code** (Anthropic's Claude models) as the main coding tool. It wrote and
reviewed code, contracts, tests, the Python drawing generators, tools and documentation, under the team's direction.
The team reviewed and tested the work, and deployed every contract from its own wallet. Claude Code was used
throughout the build; many commits carry a `Co-Authored-By: Claude` line.

OpenAI Codex assisted with the December 2026 web interface, animation, testing and documentation update.

Inside the product, Cloudflare Workers AI screens uploaded profile pictures before anyone else sees them.

## Attribution

Code from elsewhere, inside this repository:

- **OpenZeppelin's Base64 library** (MIT) is embedded in each game contract to build `tokenURI`. It is changed only
  to mask the bytes past the input.
- **Pyth's Entropy interfaces** (`contracts/src/fightclub/IEntropyV2.sol`, `IEntropyConsumer.sol`, Apache-2.0) are
  taken from Pyth's published SDK.
- **The SSTORE2 pattern**, as in [solmate](https://github.com/transmissions11/solmate): the art contracts store data as
  the code of a contract, behind its 11-byte deploy prefix.
- **forge-std** (MIT / Apache-2.0) is vendored in `contracts/lib/forge-std`.

Libraries and services this project uses, under their own licences:

- **Site:** [React](https://react.dev), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com),
  [viem](https://viem.sh), [mera](https://www.npmjs.com/package/@category-labs/mera) by Category Labs (passkey
  accounts), [@scure/bip32 and @scure/bip39](https://github.com/paulmillr/scure-bip39) (key derivation),
  [WalletConnect](https://walletconnect.network), [uqr](https://github.com/unjs/uqr) (QR codes).
- **Contracts and tooling:** [Foundry](https://getfoundry.sh),
  [Puppeteer](https://pptr.dev) (tooling), [Wrangler](https://developers.cloudflare.com/workers/wrangler/).
- **Services:** [Pyth Entropy](https://docs.pyth.network/entropy) (Fight Club randomness),
  [nad.fun](https://nad.fun) (the $EMO buy-and-burn), [Envio HyperSync](https://docs.envio.dev/docs/HyperSync/overview)
  (the index), [Relay](https://relay.link) (cross-chain top-ups), [KLIPY](https://klipy.com) (GIF search),
  [Cloudflare](https://www.cloudflare.com) (hosting, D1, Durable Objects, Images, Workers AI),
  [Sourcify](https://sourcify.dev) (verification), Multicall3.
- **Fonts** (SIL Open Font License): Space Grotesk, Gloria Hallelujah, Schoolbell, IBM Plex Mono.
- **Data:** the emoji picker's list is generated from Unicode's `emoji-test.txt` (Unicode License).

## Characters and artwork

The MIT licence covers the source code. It does not cover the characters or the artwork made from them:

- the pet drawings, and the portraits, cards and brand images generated from them;
- the item pictures;
- the fonts.

The cat and Emonad belong to Emonad. inversebrah, Tung Tung Tung Sahur, Thiccums and r3tards are characters from their
own communities, drawn here in Emogotchi's style. Those characters remain theirs.

The repository includes a few preview images. The full player portrait, profile picture and clip libraries live outside it. They are built by the
scripts in `tools/` (`portrait.mjs`, `pfps.mjs`, `record-anims.mjs`) and served by the live site.

## Licence

The source code is [MIT](../LICENSE). The characters and artwork are not covered by it (see Characters and artwork above).
