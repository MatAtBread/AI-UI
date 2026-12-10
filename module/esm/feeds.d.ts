export interface Feed {
    source: unknown;
    stop(): void;
}
export declare function isFeeding(): boolean;
export declare function asFeed(fn: () => void): void;
export declare function currentFeed(obj: object, k: PropertyKey): Feed | undefined;
export declare function stopFeed(obj: object, k: PropertyKey): void;
export declare function startFeed(obj: object, k: PropertyKey, feed: Feed): void;
export declare function endFeed(obj: object, k: PropertyKey, feed: Feed): void;
