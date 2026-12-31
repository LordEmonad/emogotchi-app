<a href="https://emogotchi.emonad.lol/?demo"><img src="docs/images/welcome.gif" width="100%" alt="Emogotchi. All six pets welcome you home, from a cat lifting its paw to Emonad putting a hand on his heart."></a>

<p align="center">
  <strong><a href="https://emogotchi.emonad.lol/?demo">Play the demo</a> &nbsp;·&nbsp; <a href="https://emogotchi.emonad.lol/adopt/">Choose a pet</a> &nbsp;·&nbsp; <a href="https://emonad.lol/games/emogotchi/">Care guide</a> &nbsp;·&nbsp; <a href="#run-it-yourself">Run locally</a> &nbsp;·&nbsp; <a href="CHANGELOG.md">What changed</a></strong>
</p>

**Emogotchi** is a virtual pet game on [Monad](https://www.monad.xyz/) by [The Emonad Foundation](https://foundation.emonad.lol/). Your pet carries its name, portrait and care record in your wallet. The little things it learns about you stay in your browser.

## Welcome home

Start two visits by petting your cat. Leave the room for at least five minutes between visits. On your third visit, watch what happens after the hello. Your cat leans in for a cheek rub.

Other pets pick up different habits. A regular first meal gets two sniffs. Play gets a crouch and a hop. Bath time gets a shake. A sleeping pet stays asleep if you stroke it.

<table>
  <tr>
    <td width="50%"><a href="https://emogotchi.emonad.lol/?demo&amp;pet=cat"><img src="docs/images/room.jpg" width="100%" alt="A crowned cat kneads the floor after a stroke. Food, cleanliness, fun and energy sit above their care buttons."></a></td>
    <td width="50%"><a href="https://emogotchi.emonad.lol/?demo&amp;pet=frok"><img src="docs/images/frok.jpg" width="100%" alt="The inversebrah room, with its four extra actions below the care buttons."></a></td>
  </tr>
  <tr>
    <td valign="top"><strong><a href="https://emogotchi.emonad.lol/?demo&amp;pet=cat">Meet the cat</a></strong><br>Tap either cheek. Wait for the paws to start kneading.</td>
    <td valign="top"><strong><a href="https://emogotchi.emonad.lol/?demo&amp;pet=frok">Meet inversebrah</a></strong><br>Try Screenshot, then tap him and watch the side-eye.</td>
  </tr>
</table>

**Try another room** &nbsp; [Sahur](https://emogotchi.emonad.lol/?demo&pet=sahur) · [Thiccums](https://emogotchi.emonad.lol/?demo&pet=thiccums) · [r3tardgotchi](https://emogotchi.emonad.lol/?demo&pet=r3tards) · [Emonad](https://emogotchi.emonad.lol/?demo&pet=emonad)

The demo simulates every transaction. One day takes eight minutes. In a live room, care uses real MON. Check the action price and the network fee before confirming.

## Caring for a live pet

[Adopt](https://emogotchi.emonad.lol/adopt/) with a passkey, a browser wallet or WalletConnect. You can mint one pet from each of five collections per wallet. The original cat came from an airdrop and has a separate [claim list](https://emogotchi.emonad.lol/claim/).

| Action | Original cat | Other five collections |
| --- | --- | --- |
| Feed, wash, play, put to bed or clean up | 1 MON + gas per action | Gas only |
| Pet or wake | Gas only | Gas only |
| Name or rename | 10 MON + gas | 10 MON + gas |
| Revive | 1,000 MON + gas | Gas only |

A full meal gives you 48 hours to feed again. Only hunger can turn a pet into a ghost. **Feed after revival.** The meters restart at 60, which gives you 38 hours and 24 minutes until the next meal is due. [Read the rules](https://emogotchi.emonad.lol/faq/).

## What is in it

- **[Pet gallery](https://emogotchi.emonad.lol/pets/)** · Look up a pet by name, number or wallet. Its ERC-721 contract draws an SVG portrait from its current mood, crown and on-chain artwork.
- **[Emotown](https://emogotchi.emonad.lol/emotown/)** · Meet pets cared for in the last 24 hours. Watch their actions replay in the street. Owners can sign in to chat with a named pet.
- **[Item shop](https://emogotchi.emonad.lol/shop/)** · Dress a pet, change its room or give it a toy. Sleeves and hats follow the same joints as the pet.
- **[Rankings](https://emogotchi.emonad.lol/leaderboard/)** · After a week of care history, a pet can compete for one of 100 crowns in its collection.
- **[Fight Club](https://emogotchi.emonad.lol/fightclub/)** · An optional two-pet match with a MON stake. Pyth Entropy picks a winner, who receives the pot less 5%.

## How it works

| Part | Start here |
| --- | --- |
| Pet room | [Room layout](apps/web/src/ui/PetView.tsx), [stage](apps/web/src/scene/Stage.tsx) and [action queue](apps/web/src/scene/director.ts) |
| Animation | [SVG rig](apps/web/src/pet/rig.ts), [gestures](apps/web/src/scene/habits.ts) and [drawing generators](packages/pet/design/) |
| Recognition | [Visit memory](apps/web/src/scene/visits.ts) keeps the time, touch side and routine separately for each owner and pet. Clearing site data resets it. |
| Wallet | [Passkeys](apps/web/src/passkey/), [wallet connection](apps/web/src/wallet.ts) and [Monad client](packages/chain/src/) |
| Game state | [Solidity contracts](contracts/src/), [contract tests](contracts/test/) and [mainnet addresses](docs/Launch.md#contracts-monad-mainnet) |
| Services | [Static site](site/) and [API Worker](worker/), including the event index, chat and notifications |

The game runs on Monad mainnet, chain ID 143. Care updates the contract. The room plays the corresponding animation after confirmation. Greetings and idle movements cost nothing. A separate transaction buys and burns $EMO from the share of eligible payments set aside by the contracts.

## Run it yourself

Use Node.js 22.6 or newer and pnpm 9. The root package pins the pnpm version.

```sh
corepack enable
pnpm install --frozen-lockfile
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Open [the local demo](http://localhost:5173/?demo) and look for **Demo · No transactions**. On Windows, use `Copy-Item apps/web/.env.example apps/web/.env.local` in PowerShell for the copy step.

> [!IMPORTANT]
> The example configuration points to mainnet. The development server forwards API requests to the live service. Connecting a funded account and confirming an action outside demo mode can spend real MON.

```sh
pnpm typecheck
pnpm build
pnpm --dir worker test
node --experimental-strip-types tools/check-visit-memory.mjs
```

See the [developer guide](docs/Development.md) for the browser checks, drawings, contract tests and local Worker. [CI](https://github.com/LordEmonad/emogotchi-app/actions/workflows/ci.yml) runs the site, Worker and contract suites. Cloudflare serves the [live build](https://emogotchi.emonad.lol/).

## Project history

Emogotchi launched on Monad in September 2026. The [launch record](docs/Launch.md) includes the Metropolis submission, contract addresses, transaction receipts, release timeline, credits and AI tooling.

[![Watch the original Emogotchi walkthrough on YouTube, 2 minutes 58 seconds](docs/demo-cover.png)](https://youtu.be/CiL8blAMIZs)

## License

The [MIT license](LICENSE) covers the code. Characters, art, item illustrations and fonts retain their respective rights. See [characters and artwork](docs/Launch.md#characters-and-artwork).
