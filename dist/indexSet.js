"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * A set of fragment indexes, one bit for each fragment of the message
 */
class IndexSet {
    constructor(words, _size) {
        this.words = words;
        this._size = _size;
        // No word before `start` or after `end` holds an index
        this.start = 0;
        this.end = words.length - 1;
        this.narrow();
    }
    static from(indexes, fragmentCount) {
        const words = new Uint32Array(Math.ceil(fragmentCount / 32));
        indexes.forEach(index => {
            words[index >>> 5] |= 1 << (index & 31);
        });
        return new IndexSet(words, indexes.length);
    }
    get size() { return this._size; }
    /**
     * The lowest index in the set
     */
    get first() {
        const word = this.words[this.start];
        return this.start * 32 + 31 - Math.clz32(word & -word);
    }
    equals(other) {
        return this._size === other._size && this.isSubsetOf(other);
    }
    isSubsetOf(other) {
        if (this._size > other._size) {
            return false;
        }
        for (let i = this.start; i <= this.end; i++) {
            if (this.words[i] & ~other.words[i]) {
                return false;
            }
        }
        return true;
    }
    /**
     * Takes the indexes of `subset` out of this set
     */
    remove(subset) {
        for (let i = subset.start; i <= subset.end; i++) {
            this.words[i] ^= subset.words[i];
        }
        this._size -= subset._size;
        this.narrow();
    }
    narrow() {
        while (this.start < this.end && this.words[this.start] === 0) {
            this.start++;
        }
        while (this.start < this.end && this.words[this.end] === 0) {
            this.end--;
        }
    }
}
exports.default = IndexSet;
//# sourceMappingURL=indexSet.js.map