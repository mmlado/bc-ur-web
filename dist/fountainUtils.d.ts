import Xoshiro from "./xoshiro";
export declare const chooseDegree: (seqLength: number, rng: Xoshiro) => number;
/**
 * Returns the first `count` items of the shuffled `items`
 */
export declare const shuffle: (items: number[], rng: Xoshiro, count?: number) => number[];
export declare const chooseFragments: (seqNum: number, seqLength: number, checksum: number) => number[];
