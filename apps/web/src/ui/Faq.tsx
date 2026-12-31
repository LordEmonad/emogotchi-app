/** Shared by the public home page and /faq for players who are already connected. */
export function Faq() {
  return (
    <section className="faq" id="faq" aria-label="Questions">
      <h2>Questions people ask</h2>
      <details>
        <summary>Which pets are free?</summary>
        <p>On the <a href="/adopt">adoption page</a>, you can mint one of each free pet per wallet. Minting, care and revival cost only network gas, paid in MON. The original cat came by airdrop or <a href="/claim">claim list</a>. Feeding, washing, playing, putting a cat to bed and cleaning up each cost 1 MON plus gas.</p>
        <p>Petting and waking any pet cost only gas. Naming or renaming any pet is optional and costs 10 MON plus gas. Items and Fight Club stakes are separate.</p>
      </details>
      <details>
        <summary>How often do I feed my pet?</summary>
        <p>Feed it daily. A new pet’s clock starts with its first care action or seven days after minting, whichever comes first. Petting alone doesn’t start the clock.</p>
        <p>A full bowl empties in 24 hours. If it stays empty for another 24 hours, your pet dies. Washing, playing and sleeping help its mood but don’t refill the bowl.</p>
      </details>
      <details>
        <summary>What happens when it dies?</summary>
        <p>Your pet becomes a ghost. You can leave it that way or revive it at any time. Revival costs <b>1,000 MON plus gas for the original cat</b> and <b>gas only for free-mint pets</b>. The death stays on the pet’s record.</p>
        <p>Feed your pet after revival. All four meters return to 60, so you have 38 hours and 24 minutes to feed it again. A full meal resets the clock to 48 hours.</p>
      </details>
      <details>
        <summary>How does my pet earn a crown?</summary>
        <p>Take care of food, cleanliness, fun and energy. After a week of care history, your pet can compete for one of 100 crowns in its collection. See the current <a href="/leaderboard">rankings</a>.</p>
      </details>
      <details>
        <summary>Why does the picture in my wallet look different?</summary>
        <p>Wallets and marketplaces can show an older picture. Open the pet here to check its current meters and mood before relying on an image.</p>
      </details>
      <details>
        <summary>Where does the MON go?</summary>
        <p>The contracts set aside 80% of paid cat care, naming fees and paid item sales to buy and burn EMO. For cat revival, half of the fee goes into that queue. The burn happens in a separate transaction. Network gas goes toward processing transactions.</p>
      </details>
      <details>
        <summary>Can I care for cats without this site?</summary>
        <p>The original cat contract accepts MON directly from the wallet that owns the cats. The whole number N selects how many eligible cats to care for, up to 200. The decimal selects the action.</p>
        <table className="faq-table"><tbody>
          <tr><th scope="row">N.0</th><td>Feed N cats, hungriest first</td></tr>
          <tr><th scope="row">N.1</th><td>Play with N cats, most bored first</td></tr>
          <tr><th scope="row">N.2</th><td>Wash N cats, dirtiest first</td></tr>
          <tr><th scope="row">N.3</th><td>Put N cats to sleep, most tired first</td></tr>
          <tr><th scope="row">N.4</th><td>Clean up N poops</td></tr>
          <tr><th scope="row">1000.0</th><td>Revive the cat that has been dead longest</td></tr>
        </tbody></table>
        <p>Only the original cat contract uses these amounts. If too few cats qualify, the transaction reverts and can still cost gas.</p>
      </details>
      <details>
        <summary>Can I care for several pets at once?</summary>
        <p>Use the All tab to feed, wash or play with eligible pets together. Check the total on each button. Only cats add a care fee, and network gas still applies.</p>
      </details>
      <details>
        <summary>What can my pet wear?</summary>
        <p>The <a href="/shop">item shop</a> has outfits, hair, rooms and toys. Check each item’s price, supply and claim rules. One copy can dress multiple pets in your wallet. If you sell your last copy, they take it off.</p>
      </details>
      <details>
        <summary>What moves with the NFT if I sell it?</summary>
        <p>The pet keeps its meters, name, streak, score, crown and history of care, deaths and revivals. Shop items belong to the wallet separately.</p>
      </details>
      <details>
        <summary>Why can I pet my cat but not feed it?</summary>
        <p>Petting costs only gas. Feeding sends 1 MON as well. A smart account can have a 10 MON reserve that limits what it can send. Check the active network, available balance and gas estimate in your wallet.</p>
      </details>
      <details>
        <summary>How do I play on my phone?</summary>
        <p>Choose Connect wallet and use a supported passkey, a wallet app’s browser or WalletConnect if offered. Come back with the same account to see your pets.</p>
      </details>
    </section>
  );
}
