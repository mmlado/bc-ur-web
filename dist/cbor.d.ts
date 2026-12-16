/// <reference types="node" />
export declare const cborEncode: (data: any) => Buffer;
export declare const cborDecode: (data: string | Buffer) => any;
export declare class CborReader {
    private data;
    private offset;
    constructor(data: Buffer);
    readArrayLength(): number;
    readUint32(): number;
    readBytes(): Buffer;
    private readHead;
    private readByte;
}
