/**
 * A set of fragment indexes, one bit for each fragment of the message
 */
export default class IndexSet {
    private words;
    private _size;
    private start;
    private end;
    private constructor();
    static from(indexes: number[], fragmentCount: number): IndexSet;
    get size(): number;
    /**
     * The lowest index in the set
     */
    get first(): number;
    equals(other: IndexSet): boolean;
    isSubsetOf(other: IndexSet): boolean;
    /**
     * Takes the indexes of `subset` out of this set
     */
    remove(subset: IndexSet): void;
    private narrow;
}
