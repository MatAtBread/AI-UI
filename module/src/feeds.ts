/* Internal (not exported by ai-ui.ts): the source currently "feeding" a property of an object, that is, assigning
  values to it over time. A source is an async iterable or a promise assigned as an attribute, or an async iterable
  piped into an iterable property.

  Only used when the `latestAssignmentWins` option is set (#64). Then, assigning anything to a property stops the source
  currently feeding it, so the most recent assignment wins. Assignments made by a source itself (and AI-UI's own
  internal assignments) are made within `asFeed()`, and don't stop anything.
*/

export interface Feed {
  source: unknown;  // The async iterable or promise
  stop(): void;     // Stop it assigning values
}

const feeds = new WeakMap<object, Map<PropertyKey, Feed>>();
let feeding = 0;

/* True if an assignment is being made by a source (or by AI-UI itself), rather than by the user */
export function isFeeding() {
  return feeding > 0;
}

/* Make assignments as a source (or internally), so they don't stop the source feeding the property */
export function asFeed(fn: () => void) {
  feeding += 1;
  try {
    fn();
  } finally {
    feeding -= 1;
  }
}

export function currentFeed(obj: object, k: PropertyKey) {
  return feeds.get(obj)?.get(k);
}

/* Stop the source currently feeding obj[k], if any */
export function stopFeed(obj: object, k: PropertyKey) {
  const map = feeds.get(obj);
  const feed = map?.get(k);
  if (feed) {
    map!.delete(k);
    feed.stop();
  }
}

/* `feed` is now the source feeding obj[k]. Any other source is stopped */
export function startFeed(obj: object, k: PropertyKey, feed: Feed) {
  stopFeed(obj, k);
  let map = feeds.get(obj);
  if (!map) feeds.set(obj, map = new Map());
  map.set(k, feed);
}

/* `feed` has finished, so forget it (unless another source has already replaced it) */
export function endFeed(obj: object, k: PropertyKey, feed: Feed) {
  const map = feeds.get(obj);
  if (map?.get(k) === feed)
    map.delete(k);
}
