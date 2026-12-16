/// <reference types="node" />
import { FountainEncoderPart } from "./fountainEncoder";
import IndexSet from "./indexSet";
export declare class FountainDecoderPart {
    private _indexes;
    private _fragment;
    private takenOut;
    constructor(_indexes: IndexSet, _fragment: Buffer);
    get indexes(): IndexSet;
    get fragment(): Buffer;
    static fromEncoderPart(encoderPart: FountainEncoderPart): FountainDecoderPart;
    isSimple(): boolean;
    /**
     * Whether the other parts already hold everything this one was mixed from
     */
    isEmpty(): boolean;
    /**
     * Takes `part` out of this one, if all the fragments mixed into it are mixed into this one too
     */
    reduceBy(part: FountainDecoderPart): void;
}
declare type PartIndexes = number[];
export default class FountainDecoder {
    private error;
    private result;
    private expectedMessageLength;
    private expectedChecksum;
    private expectedFragmentLength;
    private processedPartsCount;
    private expectedFragmentCount;
    private lastPart;
    private queuedParts;
    private mixedParts;
    private simpleParts;
    private validatePart;
    private reduceMixedBy;
    private processSimplePart;
    private processMixedPart;
    private processQueuedItem;
    static joinFragments: (fragments: Buffer[], messageLength: number) => Buffer;
    receivePart(encoderPart: FountainEncoderPart): boolean;
    isComplete(): boolean;
    isSuccess(): boolean;
    resultMessage(): Buffer;
    isFailure(): boolean;
    resultError(): string;
    expectedPartCount(): number;
    getExpectedPartIndexes(): PartIndexes;
    getReceivedPartIndexes(): PartIndexes;
    getLastPartIndexes(): PartIndexes;
    estimatedPercentComplete(): number;
    getProgress(): number;
}
export {};
