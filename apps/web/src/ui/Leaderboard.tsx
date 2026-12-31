import { useRead, ReadIssue } from './ReadIssue';
import { useCallback, useState } from 'react';
import type { Collection } from '@emo-pets/chain';
import { Icon } from './Icon';
import { PETS, fallbackName, knownPets } from '../pets';
import { NftArt, type NftState } from './NftArt';
import { CHAIN_MODE, chainClient, chainCfg } from '../game/chain';
import { shortAddr } from '../wallet';
import { BurnBar } from './BurnBar';

/**
 * /leaderboard. Ranked by care score: the average of the four meters over the last 7 days,
 * ties broken by the longer streak. Names are the cat's on-chain name if it has one, else the
 * owner's wallet name, else the short address. Demo rows are only for builds without a contract.
 */
type Row = { rank: number; id?: number; name: string; named: boolean; owner: string; ownerAddr?: string; score: number; streak: number; spent: number; state: NftState; abuses?: number };

const MOCK: Row[] = [
  { rank: 1, name: 'Muffin', named: true, owner: 'lordemo.mon', score: 97.4, streak: 41, spent: 2_418_000, state: 'happy' },
  { rank: 1, name: 'gmgm.mon', named: false, owner: '0x8D34…2EAb', score: 97.4, streak: 38, spent: 1_902_500, state: 'content' },
  { rank: 3, name: 'Sir Pounce', named: true, owner: '0x71C7…9A21', score: 94.8, streak: 29, spent: 1_711_200, state: 'happy' },
  { rank: 4, name: 'Nyx', named: true, owner: 'catmom.mon', score: 93.0, streak: 35, spent: 1_540_000, state: 'content' },
  { rank: 5, name: '0x3F0a…c1D9', named: false, owner: '0x3F0a…c1D9', score: 91.2, streak: 22, spent: 1_101_000, state: 'content' },
  { rank: 6, name: 'Bean', named: true, owner: 'monadmaxi.mon', score: 89.7, streak: 27, spent: 998_400, state: 'happy' },
  { rank: 7, name: 'Widow', named: true, owner: '0xA1b2…77E0', score: 88.3, streak: 19, spent: 876_000, state: 'content' },
  { rank: 8, name: 'degen.mon', named: false, owner: 'degen.mon', score: 84.9, streak: 14, spent: 812_300, state: 'bored' },
  { rank: 9, name: 'Pixel', named: true, owner: '0x5E2f…10bC', score: 82.1, streak: 16, spent: 640_000, state: 'content' },
  { rank: 10, name: 'Toast', named: true, owner: '0x99Aa…F00d', score: 79.6, streak: 11, spent: 590_100, state: 'hungry' },
  { rank: 11, name: '0xB0b1…e5e5', named: false, owner: '0xB0b1…e5e5', score: 74.0, streak: 9, spent: 402_000, state: 'grubby' },
  { rank: 12, name: 'Mochi', named: true, owner: 'emofan.mon', score: 70.2, streak: 12, spent: 388_000, state: 'sleepy' },
];

const fmt = (n: number) => n.toLocaleString();

/** Live: the contract's crown list, each cat's state read for its name, owner and mood. */
function useLiveRows(col: Collection) {
  const load = useCallback(async (): Promise<Row[]> => {
    const client = chainClient!;
    const list = await client.crownList(col);
    const views = await client.catsByIds(list.map((e) => e.id), col);
    return views
      .map((v) => ({ v, live: list.find((e) => e.id === v.id)! }))
      .filter(({ v }) => v.alive)
      .sort((a, b) => b.live.score - a.live.score || b.live.streak - a.live.streak)
      .map(({ v, live }, i) => ({ rank: i + 1, id: v.id, name: v.name || fallbackName(col, v.id), named: !!v.name, owner: shortAddr(v.owner), ownerAddr: v.owner.toLowerCase(), score: live.score, streak: v.streak, spent: Number(v.monPaid / 1_000_000_000_000_000_000n), state: v.mood as NftState, abuses: (__R3TARDS__ && col === 'r3tards') || (__EMONAD__ && col === 'emonad') ? v.pets : v.screenshots + v.slaps + v.squeezes + v.burns + v.tungs + (__THICCUMS__ ? v.bounces ?? 0 : 0) }));   // (a r3tard has no stunt: his column is how often he has been petted)
  }, [col]);
  return useRead(chainClient ? load : null, 15_000);
}

export function Leaderboard({ me }: { me?: string | null }) {
  const pets = knownPets();
  const [col, setCol] = useState<Collection>('cat');
  const frok = col !== 'cat';   // a free pet: his column is his stunts, not MON burned
  const P = PETS[col];
  const PET = P.one; const MANY = P.many;
  const img = (state: NftState) => `/nft/${P.portraits}${state}-1024.png`;
  const liveRows = useLiveRows(col);
  const data: Row[] = CHAIN_MODE ? (liveRows.data ?? []) : MOCK;
  const top = data.slice(0, 3); const rest = data.slice(3);
  // live: everyone in the list wears the crown. Demo: the top 100, ties at the 100th place too
  const CROWN_SLOTS = 100;
  const cutoff = data[Math.min(CROWN_SLOTS, data.length) - 1]?.score ?? 0;
  const crowned = (r: Row) => CHAIN_MODE || r.score >= cutoff;
  return (
    <main className="lb">
      <div className="lb-head">
        <h1>Best kept {MANY}</h1>
        <p>The top 100 {MANY} wear a crown. Each pet needs a week of care to qualify. All four meters count toward its score, and a longer streak breaks a tie.</p>
        {pets.length > 1
          ? <div className="lb-tabs" role="tablist">{pets.map((c) => <button key={c} className={col === c ? 'is-on' : ''} role="tab" aria-selected={col === c} onClick={() => setCol(c)}>{PETS[c].label}</button>)}</div>
          : <div className="lb-tabs" role="tablist"><button className="is-on" role="tab">This week</button><button role="tab">All time</button><button role="tab">Most burned</button></div>}
      <BurnBar />
      </div>

      {data.length > 0 && <><ol className="podium">
        {[top[1], top[0], top[2]].map((r, i) => r && (
          <li key={r.id ?? r.name} className={`podium-card place-${crowned(r) ? 1 : i === 0 ? 2 : 3}`}>
            <span className="podium-rank">{crowned(r) ? `#${r.rank} · wears the crown` : `#${r.rank}`}</span>
            {crowned(r) ? <div className="podium-img podium-live"><NftArt state={r.state} crown character={P.character} /></div> : <img className="podium-img" src={img(r.state)} alt="" width={512} height={512} />}
            <span className="podium-name">{r.name}</span>
            {r.named && r.ownerAddr ? <a className="podium-owner tnum" href={`/u/${r.ownerAddr}`}>{r.owner}</a> : <span className="podium-owner tnum">{r.named ? r.owner : 'unnamed'}</span>}
            <span className="podium-score tnum">{r.score.toFixed(1)}</span>
            <span className="podium-meta tnum">{frok ? <><Icon name={col === 'sahur' ? 'tung' : __THICCUMS__ && col === 'thiccums' ? 'sparkle' : (__R3TARDS__ && col === 'r3tards') || (__EMONAD__ && col === 'emonad') ? 'heart' : 'pow'} size={12} /> {fmt(r.abuses ?? 0)}</> : <><Icon name="coin" size={12} /> {fmt(r.spent)}</>} · {r.streak}d</span>
          </li>
        ))}
      </ol>

      <div className="lb-table" role="table">
        <div className="lb-row lb-th" role="row"><span>#</span><span>{col === 'cat' ? 'Cat' : PET}</span><span className="hide-sm">Owner</span><span>Score</span><span className="hide-sm">Streak</span><span>{col === 'sahur' ? 'Tungs' : __THICCUMS__ && col === 'thiccums' ? 'Bounces' : (__R3TARDS__ && col === 'r3tards') || (__EMONAD__ && col === 'emonad') ? 'Petted' : frok ? 'Abused' : 'MON paid'}</span></div>
        {rest.map((r) => (
          <div key={r.id ?? r.name} className={`lb-row ${me && r.owner === me ? 'is-me' : ''}`} role="row">
            <span className="tnum lb-rank">{r.rank}{crowned(r) && <span className="lb-crown" title="Wears the crown">♛</span>}</span>
            <span className="lb-cat"><img src={img(r.state)} alt="" width={64} height={64} /><span className="lb-name">{r.name}{!r.named && <small>unnamed</small>}</span></span>
            {r.ownerAddr ? <a className="tnum hide-sm lb-owner" href={`/u/${r.ownerAddr}`}>{r.owner}</a> : <span className="tnum hide-sm lb-owner">{r.owner}</span>}
            <span className="tnum lb-score">{r.score.toFixed(1)}</span>
            <span className="tnum hide-sm">{r.streak}d</span>
            <span className="tnum lb-burn">{frok ? <><Icon name={col === 'sahur' ? 'tung' : __THICCUMS__ && col === 'thiccums' ? 'sparkle' : (__R3TARDS__ && col === 'r3tards') || (__EMONAD__ && col === 'emonad') ? 'heart' : 'pow'} size={12} /> {fmt(r.abuses ?? 0)}</> : <><Icon name="coin" size={12} /> {fmt(r.spent)}</>}</span>
          </div>
        ))}
      </div></>}
      {CHAIN_MODE && liveRows.failed
        ? <ReadIssue retry={liveRows.retry}>Couldn’t load the rankings.</ReadIssue>
        : CHAIN_MODE
        ? <p className="lb-note">{liveRows.data === null ? 'Reading the crown list from the contract…' : data.length === 0 ? `No ${PET} wears the crown yet. A ${PET} needs a week of care history before it can rank.` : `Live from the contract: every ${PET} here wears the crown right now. Scores update as you care for your pet.`}</p>
        : <p className="lb-note">Live once the contract and indexer are up. Numbers here are placeholders.</p>}
    </main>
  );
}
