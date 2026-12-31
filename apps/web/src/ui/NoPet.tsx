import { useState } from 'react';
import { PETS } from '../pets';

export function RoomLoading({ pet, failed, onRetry }: { pet: string | null; failed: boolean; onRetry: () => Promise<void> }) {
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    try { await onRetry(); } finally { setRetrying(false); }
  };
  return (
    <main className="nopet">
      <div className="shell"><div className="empty-room">
        <div className="empty-dots" />
        <div className="empty-floor" />
        <div className="empty-card">
          <h2 role="status">{failed ? `Couldn’t load ${pet ?? 'your pets'}` : pet ? `Looking for ${pet}…` : 'Looking in your wallet…'}</h2>
          {failed && <>
            <p>We’ll keep checking Monad.</p>
            <div className="empty-actions">
              <button type="button" className="btn btn-pink" disabled={retrying} onClick={retry}>{retrying ? 'Checking…' : 'Try again'}</button>
              {pet && <a className="btn btn-ghost" href="/">Back home</a>}
            </div>
          </>}
        </div>
      </div></div>
    </main>
  );
}

export function NoPet({ onDemo, address, claimHref = null }: { onDemo: () => void; address: string; claimHref?: string | null }) {
  return (
    <main className="nopet">
      <div className="shell"><div className="empty-room">
        <div className="empty-dots" />
        <div className="empty-floor" />
        <div className="empty-card">
          <div className="empty-pets" aria-hidden>
            {[PETS.frok, PETS.cat, PETS.sahur].map(p => <img key={p.col} src={'/social/av/' + p.portraits + 'content.webp'} alt="" />)}
          </div>
          <h2>No pets here yet</h2>
          <p className="tnum">{address.slice(0, 6)}…{address.slice(-4)} is connected.</p>
          <div className="empty-actions">
            <a className="btn btn-pink" href="/adopt">Get a pet</a>
            {claimHref && <a className="btn btn-ghost" href={claimHref}>Check the cat claim</a>}
          </div>
          <button className="link" onClick={onDemo}>Try the demo cat →</button>
        </div>
      </div></div>
    </main>
  );
}
