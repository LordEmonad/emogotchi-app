import { chainClient, chainCfg } from '../game/chain';
import { useRead } from './ReadIssue';

const fetchItems = chainClient && chainCfg?.items ? () => chainClient!.items() : null;

export function useCatalogue() {
  const { data, failed, retry } = useRead(fetchItems, 30_000);
  // Only a successful read can establish that a pack hasn't launched.
  const unavailable = failed || !fetchItems;
  return {
    catalogue: data, loadCatalogue: retry, failed,
    pendingLabel: unavailable ? 'Unavailable' : data === null ? 'Checking…' : 'Coming soon',
  };
}
