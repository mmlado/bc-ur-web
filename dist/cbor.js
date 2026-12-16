"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CborReader = exports.cborDecode = exports.cborEncode = void 0;
const assert_1 = __importDefault(require("assert"));
const cbor = require('cbor-sync');
const cborEncode = (data) => {
    return cbor.encode(data);
};
exports.cborEncode = cborEncode;
const cborDecode = (data) => {
    return cbor.decode(Buffer.isBuffer(data) ? data : Buffer.from(data, 'hex'));
};
exports.cborDecode = cborDecode;
var MAJOR_TYPES;
(function (MAJOR_TYPES) {
    MAJOR_TYPES[MAJOR_TYPES["UNSIGNED"] = 0] = "UNSIGNED";
    MAJOR_TYPES[MAJOR_TYPES["BYTES"] = 2] = "BYTES";
    MAJOR_TYPES[MAJOR_TYPES["ARRAY"] = 4] = "ARRAY";
})(MAJOR_TYPES || (MAJOR_TYPES = {}));
// cbor-sync runs the length a container declares before it looks at the data, so an item of a
// known type is read here, where no length is trusted.
class CborReader {
    constructor(data) {
        this.data = data;
        this.offset = 0;
    }
    readArrayLength() {
        return this.readHead(MAJOR_TYPES.ARRAY);
    }
    readUint32() {
        const value = this.readHead(MAJOR_TYPES.UNSIGNED);
        assert_1.default(value <= 0xFFFFFFFF, 'Invalid CBOR: number over 32 bits');
        return value;
    }
    readBytes() {
        const end = this.readHead(MAJOR_TYPES.BYTES) + this.offset;
        assert_1.default(end <= this.data.length, 'Invalid CBOR: data too short');
        const bytes = Buffer.from(this.data.slice(this.offset, end));
        this.offset = end;
        return bytes;
    }
    readHead(majorType) {
        const initial = this.readByte();
        const info = initial & 0x1F;
        assert_1.default(initial >>> 5 === majorType, 'Invalid CBOR: unexpected type');
        // 28 to 30 are reserved and 31 is an indefinite length
        assert_1.default(info < 28, 'Invalid CBOR: unsupported length');
        if (info < 24) {
            return info;
        }
        let value = 0;
        for (let left = 2 ** (info - 24); left > 0; left--) {
            value = value * 256 + this.readByte();
        }
        return value;
    }
    readByte() {
        assert_1.default(this.offset < this.data.length, 'Invalid CBOR: data too short');
        return this.data[this.offset++];
    }
}
exports.CborReader = CborReader;
//# sourceMappingURL=cbor.js.map