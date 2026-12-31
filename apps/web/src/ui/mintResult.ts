import { erc721Abi, parseEventLogs, zeroAddress } from 'viem';
import type { Collection } from '@emo-pets/chain';
import { chainClient } from '../game/chain';

// Called only after the write has confirmed. Neither the latest supply nor the highest
// token in a wallet reliably identifies the pet this transaction minted.
export async function mintedPetId(hash: `0x${string}`, col: Collection, owner: string) {
  if (!chainClient) return null;
  try {
    const contract = chainClient.addr(col).toLowerCase();
    const { logs } = await chainClient.pub.getTransactionReceipt({ hash });
    const transfer = parseEventLogs({ abi: erc721Abi, logs, eventName: 'Transfer' }).find(
      e => e.address.toLowerCase() === contract && e.args.from === zeroAddress &&
        e.args.to.toLowerCase() === owner.toLowerCase(),
    );
    return transfer ? Number(transfer.args.tokenId) : null;
  } catch {
    // The wallet link still works if the receipt is temporarily unavailable.
    return null;
  }
}

export function transactionMessage(err: unknown) {
  const message = err instanceof Error ? err.message : '';
  return message && message.length <= 220 && !/request body|https?:|0x[0-9a-f]{64}/i.test(message)
    ? message : 'Couldn’t confirm the transaction. Check your wallet activity before trying again.';
}
