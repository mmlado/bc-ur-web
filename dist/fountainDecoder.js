"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FountainDecoderPart = void 0;
const utils_1 = require("./utils");
const fountainUtils_1 = require("./fountainUtils");
const errors_1 = require("./errors");
const indexSet_1 = __importDefault(require("./indexSet"));
class FountainDecoderPart {
    constructor(_indexes, _fragment) {
        this._indexes = _indexes;
        this._fragment = _fragment;
        // Fragments of the parts taken out of `_indexes`, still mixed into `_fragment`
        this.takenOut = [];
    }
    get indexes() { return this._indexes; }
    // Worked out on demand: a part that is dropped in the end never needs its bytes
    get fragment() {
        this._fragment = this.takenOut.reduce((fragment, other) => utils_1.bufferXOR(fragment, other), this._fragment);
        this.takenOut = [];
        return this._fragment;
    }
    static fromEncoderPart(encoderPart) {
        const indexes = fountainUtils_1.chooseFragments(encoderPart.seqNum, encoderPart.seqLength, encoderPart.checksum);
        const fragment = encoderPart.fragment;
        return new FountainDecoderPart(indexSet_1.default.from(indexes, encoderPart.seqLength), fragment);
    }
    isSimple() {
        return this.indexes.size === 1;
    }
    /**
     * Whether the other parts already hold everything this one was mixed from
     */
    isEmpty() {
        return this.indexes.size === 0;
    }
    /**
     * Takes `part` out of this one, if all the fragments mixed into it are mixed into this one too
     */
    reduceBy(part) {
        if (part.indexes.isSubsetOf(this.indexes)) {
            this.indexes.remove(part.indexes);
            this.takenOut.push(part.fragment);
        }
    }
}
exports.FountainDecoderPart = FountainDecoderPart;
class FountainDecoder {
    constructor() {
        this.result = undefined;
        this.expectedMessageLength = 0;
        this.expectedChecksum = 0;
        this.expectedFragmentLength = 0;
        this.processedPartsCount = 0;
        this.expectedFragmentCount = 0;
        this.lastPart = undefined;
        this.queuedParts = [];
        this.mixedParts = [];
        // By the index of their fragment, in the order they came in
        this.simpleParts = new Map();
    }
    validatePart(part) {
        // If this is the first part we've seen
        if (this.expectedFragmentCount === 0) {
            // Record the things that all the other parts we see will have to match to be valid.
            this.expectedFragmentCount = part.seqLength;
            this.expectedMessageLength = part.messageLength;
            this.expectedChecksum = part.checksum;
            this.expectedFragmentLength = part.fragment.length;
        }
        else {
            // If this part's values don't match the first part's values, throw away the part
            if (this.expectedFragmentCount !== part.seqLength) {
                return false;
            }
            if (this.expectedMessageLength !== part.messageLength) {
                return false;
            }
            if (this.expectedChecksum !== part.checksum) {
                return false;
            }
            if (this.expectedFragmentLength !== part.fragment.length) {
                return false;
            }
        }
        // This part should be processed
        return true;
    }
    reduceMixedBy(part) {
        const newMixed = [];
        this.mixedParts.forEach(mixedPart => {
            mixedPart.reduceBy(part);
            if (mixedPart.isSimple()) {
                this.queuedParts.push(mixedPart);
            }
            else if (!mixedPart.isEmpty()) {
                newMixed.push(mixedPart);
            }
        });
        this.mixedParts = newMixed;
    }
    processSimplePart(part) {
        // Don't process duplicate parts
        const fragmentIndex = part.indexes.first;
        if (this.simpleParts.has(fragmentIndex)) {
            return;
        }
        this.simpleParts.set(fragmentIndex, part);
        // If we've received all the parts
        if (this.simpleParts.size === this.expectedFragmentCount) {
            // Reassemble the message from its fragments
            const fragments = this.getExpectedPartIndexes().map(index => this.simpleParts.get(index).fragment);
            const message = FountainDecoder.joinFragments(fragments, this.expectedMessageLength);
            const checksum = utils_1.getCRC(message);
            if (checksum === this.expectedChecksum) {
                this.result = message;
            }
            else {
                this.error = new errors_1.InvalidChecksumError();
            }
        }
        else {
            this.reduceMixedBy(part);
        }
    }
    processMixedPart(part) {
        // Don't process duplicate parts
        if (this.mixedParts.some(({ indexes }) => indexes.equals(part.indexes))) {
            return;
        }
        // Reduce this part by all the others
        this.simpleParts.forEach(simplePart => part.reduceBy(simplePart));
        this.mixedParts.forEach(mixedPart => part.reduceBy(mixedPart));
        // If the part is now simple
        if (part.isSimple()) {
            // Add it to the queue
            this.queuedParts.push(part);
        }
        else if (!part.isEmpty()) {
            this.reduceMixedBy(part);
            this.mixedParts.push(part);
        }
    }
    processQueuedItem() {
        if (this.queuedParts.length === 0) {
            return;
        }
        const part = this.queuedParts.shift();
        if (part.isSimple()) {
            this.processSimplePart(part);
        }
        else {
            this.processMixedPart(part);
        }
    }
    receivePart(encoderPart) {
        if (this.isComplete()) {
            return false;
        }
        if (!this.validatePart(encoderPart)) {
            return false;
        }
        this.lastPart = encoderPart;
        this.queuedParts.push(FountainDecoderPart.fromEncoderPart(encoderPart));
        while (!this.isComplete() && this.queuedParts.length > 0) {
            this.processQueuedItem();
        }
        ;
        this.processedPartsCount += 1;
        return true;
    }
    isComplete() {
        return Boolean(this.result !== undefined && this.result.length > 0);
    }
    isSuccess() {
        return Boolean(this.error === undefined && this.isComplete());
    }
    resultMessage() {
        return this.isSuccess() ? this.result : Buffer.from([]);
    }
    isFailure() {
        return this.error !== undefined;
    }
    resultError() {
        return this.error ? this.error.message : '';
    }
    expectedPartCount() {
        return this.expectedFragmentCount;
    }
    getExpectedPartIndexes() {
        return [...new Array(this.expectedFragmentCount)].map((_, index) => index);
    }
    getReceivedPartIndexes() {
        return [...this.simpleParts.keys()];
    }
    getLastPartIndexes() {
        return this.lastPart
            ? fountainUtils_1.chooseFragments(this.lastPart.seqNum, this.lastPart.seqLength, this.lastPart.checksum)
            : [];
    }
    estimatedPercentComplete() {
        if (this.isComplete()) {
            return 1;
        }
        const expectedPartCount = this.expectedPartCount();
        if (expectedPartCount === 0) {
            return 0;
        }
        // We multiply the expectedPartCount by `1.75` as a way to compensate for the facet
        // that `this.processedPartsCount` also tracks the duplicate parts that have been
        // processeed.
        return Math.min(0.99, this.processedPartsCount / (expectedPartCount * 1.75));
    }
    getProgress() {
        if (this.isComplete()) {
            return 1;
        }
        const expectedPartCount = this.expectedPartCount();
        if (expectedPartCount === 0) {
            return 0;
        }
        return this.simpleParts.size / expectedPartCount;
    }
}
exports.default = FountainDecoder;
FountainDecoder.joinFragments = (fragments, messageLength) => {
    return Buffer.concat(fragments).slice(0, messageLength);
};
//# sourceMappingURL=fountainDecoder.js.map