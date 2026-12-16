/// <reference types="node" />
import BigNumber from 'bignumber.js';
export default class Xoshiro {
    private s;
    private high;
    private low;
    constructor(seed: Buffer);
    private roll;
    next: () => BigNumber;
    nextDouble: () => number;
    nextInt: (low: number, high: number) => number;
    nextByte: () => number;
    nextData: (count: number) => number[];
}
