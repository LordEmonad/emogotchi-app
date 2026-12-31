import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Faq } from './Faq';
import { SiteFooter } from './SiteFooter';
import { BurnBar } from './BurnBar';
import { loadDrawing, prefetchDrawings, type Character } from '../pet/Pet';
import { PETS, PET_ORDER, collectionOf, galleryHref, hasPet } from '../pets';
import { passkeyEnabled, passkeySupport } from '../passkey/support';
import { fightClient, mon } from '../fight/chain';
import './landing.css';

type Props = {
  stage: ReactNode;
  onConnect: () => void;
  connecting: boolean;
  claimHref?: string | null;
  character: Character;
  onCharacter: (c: Character) => void;
};

// The original demo pets can be previewed even in a build without a chain.
const choices = PET_ORDER.filter(c => c === 'cat' || c === 'frok' || c === 'sahur' || hasPet(c)).map(c => PETS[c]);

export function Landing({ stage, onConnect, connecting, claimHref, character, onCharacter }: Props) {
  const pet = PETS[collectionOf(character)];
  const detail = pet.mint ?? claimHref;
  useEffect(() => { prefetchDrawings(choices.map(p => p.character)); }, []);

  return (
    <main className="landing home">
      <section className="home-intro">
        <div className="home-copy">
          <p className="home-kicker"><Icon name="heart" size={18} /> Virtual pets on Monad</p>
          <h1>Feed it.<br /><span>Keep it alive.</span></h1>
          <p className="home-lede">Raise a pet in your wallet. Mint {choices.filter(p => p.free).length === 5 ? 'any of five pets' : 'a pet'} for gas only{claimHref && ', or check if you can claim the original cat'}.</p>
          <div className="cta-row">
            <a className="btn btn-pink btn-lg" href="/adopt">Get a pet <span aria-hidden>→</span></a>
            <a className="btn btn-ghost btn-lg" href="#how">How it works</a>
          </div>
          {passkeyEnabled() && passkeySupport().tier !== 'no' &&
            <p className="home-note">No wallet? <button type="button" onClick={onConnect} disabled={connecting}>Start with a passkey</button></p>}
        </div>

        <div className="home-device">
          <div className="home-screen">
            {stage}
            <div className="home-caption" aria-live="polite">
              <b>{pet.brand}</b>
              <span>Tap to pet <Icon name="heart" size={15} /></span>
            </div>
          </div>
          <div className="home-switch" role="group" aria-label="Choose a pet to preview">
            {choices.map(p => (
              <button key={p.col} type="button" aria-label={p.brand} title={p.brand} aria-pressed={character === p.character}
                onPointerDown={() => void loadDrawing(p.character)} onClick={() => onCharacter(p.character)}>
                <img src={'/social/av/' + p.portraits + 'content.webp'} width={64} height={64} draggable={false} alt="" />
              </button>
            ))}
          </div>
          <div className="home-terms">
            <span>{pet.free ? 'Mint & care · Gas only' : 'Care · 1 MON + gas'}</span>
            {detail && <a href={detail}>{pet.free ? 'Meet ' + pet.one : 'Check cat claim'} →</a>}
          </div>
        </div>
      </section>

      <section className="home-care" id="how" aria-labelledby="care-title">
        <h2 id="care-title">How it works</h2>
        <div className="home-routine">
          <div><Icon name="bowl" size={46} /><div><h3>Feed daily</h3><p>A full bowl lasts 24 hours. If it stays empty for another 24 hours, your pet becomes a ghost. Its portrait changes with its mood.</p></div></div>
          <div><Icon name="yarn" size={46} /><div><h3>Keep it happy</h3><p>Play, wash and put it to bed. A week of good care can earn a <a href="/leaderboard">crown</a>. Only hunger kills.</p></div></div>
          <div><Icon name="grave" size={46} /><div><h3>Got a ghost?</h3><p>You can revive a ghost whenever you want. All four meters return to 60 and the death stays on its record.</p></div></div>
        </div>
        <div className="home-costs">
          <div>
            <h3>What does it cost?</h3>
            <p>Add network gas to each MON price. Naming or renaming any pet costs 10 MON. Petting and waking cost gas only.</p>
          </div>
          <table>
            <thead><tr><th scope="col">Pet</th><th scope="col">Per care action</th><th scope="col">Revival</th></tr></thead>
            <tbody>
              <tr><th scope="row"><a href="/adopt">Free mints</a></th><td>Gas only</td><td>Gas only</td></tr>
              <tr><th scope="row">{claimHref ? <a href={claimHref}>Original cat</a> : 'Original cat'}</th><td>1 MON</td><td>1,000 MON</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <LiveRow />
      <nav className="home-links" aria-label="Explore Emogotchi">
        <a href={galleryHref(pet.col)}><Icon name="heart" size={22} />Pet gallery</a>
        <a href="/shop"><Icon name="pumpkin" size={25} />Item shop</a>
        <a href="/nft"><Icon name="sparkle" size={24} />On-chain art</a>
        <a href="/inversebrah"><Icon name="camera" size={24} />inversebrah art</a>
      </nav>
      <BurnBar />
      <Faq />
      <SiteFooter />
    </main>
  );
}

type Live = { town: number | null; fights: number | null; open: { n: number; top: bigint } | null };

/**
 * The two places where things are happening right now, under the hero (2026-10-02): the town and the ring were
 * reachable only from the nav, which a 1440 laptop did not even show. Each card is its link card's picture without the words (`og-emotown.mjs --bare`, `og-fightclub.mjs --bare`) with a
 * live number read once, on the page's first paint; a number the site cannot read is left out, never shown as 0.
 */
function LiveRow() {
  const [live, setLive] = useState<Live>({ town: null, fights: null, open: null });
  useEffect(() => {
    let gone = false;
    // who is in town: the Worker's `town` lists (the same ones Emotown places on the street), summed across pets
    void fetch('/api/stats', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j: Record<string, { town?: unknown[] }> | null) => {
      if (gone || !j) return;
      const n = Object.values(j).reduce((acc, p) => acc + (p && typeof p === 'object' && Array.isArray(p.town) ? p.town.length : 0), 0);
      if (n > 0) setLive((l) => ({ ...l, town: n }));
    }).catch(() => {});
    if (fightClient) {
      void fightClient.count().then((n) => { if (!gone) setLive((l) => ({ ...l, fights: n })); }).catch(() => {});
      void fightClient.open().then((fs) => {
        if (gone) return;
        const anyone = fs.filter((f) => !f.opponent);
        setLive((l) => ({ ...l, open: { n: anyone.length, top: anyone.reduce((m, f) => (f.stake > m ? f.stake : m), 0n) } }));
      }).catch(() => {});
    }
    return () => { gone = true; };
  }, []);
  return (
    <section className="live-two" aria-label="Happening now">
      <a className="live-card" href="/emotown" data-live="town">
        <img src="/brand/emotown-live.webp" alt="" width={1200} height={630} loading="eager" decoding="async" />
        <div className="live-card-text">
          <p className="live-card-kicker"><span className="nav-beta">Beta</span></p>
          <h2>Emotown</h2>
          <p>{live.town !== null ? <><b className="tnum">{live.town.toLocaleString('en-US')}</b> {live.town === 1 ? 'pet is' : 'pets are'} in town. </> : null}Watch recently cared-for pets wander the streets and react to their owners.</p>
          <span className="live-card-go">Walk in <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        </div>
      </a>
      <a className="live-card" href="/fightclub" data-live="fight">
        <img src="/brand/fightclub-live.webp" alt="" width={1200} height={630} loading="eager" decoding="async" />
        <div className="live-card-text">
          <p className="live-card-kicker"><span className="nav-beta">Beta</span></p>
          <h2>Fight Club</h2>
          <p>Both players stake MON. Each pet has a 50% chance to win the pot.{live.fights !== null && live.fights > 0 ? <> <b className="tnum">{live.fights.toLocaleString('en-US')}</b> challenges so far{live.open && live.open.n > 0 ? <>, <b className="tnum">{live.open.n}</b> open to anyone right now at up to <b className="tnum">{mon(live.open.top)} MON</b> a side</> : null}.</> : null}</p>
          <span className="live-card-go">Into the ring <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        </div>
      </a>
    </section>
  );
}
