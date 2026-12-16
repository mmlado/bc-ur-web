"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chooseFragments = exports.shuffle = exports.chooseDegree = void 0;
const utils_1 = require("./utils");
const xoshiro_1 = __importDefault(require("./xoshiro"));
const alias_sampling_1 = __importDefault(require("@keystonehq/alias-sampling"));
const createDegreeChooser = (seqLength) => {
    const degreeProbabilities = [...new Array(seqLength)].map((_, index) => 1 / (index + 1));
    let source;
    const sampler = alias_sampling_1.default(degreeProbabilities, undefined, () => source.nextDouble());
    return (rng) => {
        source = rng;
        return sampler.next() + 1;
    };
};
// The sampler's table has an entry per fragment and is the same for every part of a message.
let degreeChooser = { seqLength: 1, choose: createDegreeChooser(1) };
const chooseDegree = (seqLength, rng) => {
    if (degreeChooser.seqLength !== seqLength) {
        degreeChooser = { seqLength, choose: createDegreeChooser(seqLength) };
    }
    return degreeChooser.choose(rng);
};
exports.chooseDegree = chooseDegree;
/**
 * Returns the first `count` items of the shuffled `items`
 */
const shuffle = (items, rng, count = items.length) => {
    const remaining = Uint32Array.from(items);
    const result = [];
    for (let left = items.length; result.length < count; left--) {
        const index = rng.nextInt(0, left - 1);
        result.push(remaining[index]);
        remaining.copyWithin(index, index + 1, left);
    }
    return result;
};
exports.shuffle = shuffle;
const chooseFragments = (seqNum, seqLength, checksum) => {
    // The first `seqLenth` parts are the "pure" fragments, not mixed with any
    // others. This means that if you only generate the first `seqLenth` parts,
    // then you have all the parts you need to decode the message.
    if (seqNum <= seqLength) {
        return [seqNum - 1];
    }
    else {
        const seed = Buffer.concat([utils_1.intToBytes(seqNum), utils_1.intToBytes(checksum)]);
        const rng = new xoshiro_1.default(seed);
        const degree = exports.chooseDegree(seqLength, rng);
        const indexes = [...new Array(seqLength)].map((_, index) => index);
        return exports.shuffle(indexes, rng, degree);
    }
};
exports.chooseFragments = chooseFragments;
//# sourceMappingURL=fountainUtils.js.map