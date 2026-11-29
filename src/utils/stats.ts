import type { Access } from "./accesses";

// TO DO: actually replace hitrate, missrate, totaltime, and averagetime with the actual formulas. rmmbr to base it on the read policies
export function computeStats(accesses: Access[], blockSize: number, readPolicy: string, accessTime: number, writeTime: number) {
  const total = accesses.length;
  const hits = accesses.filter((a) => a.status === "hit").length;
  const misses = total - hits;
  const hitRate = total > 0 ? (hits / total) : 0;
  const missRate = total > 0 ? (misses / total) : 0;
  // accessTime = cache access time (c), writeTime = main memory access time (m), blockSize = words per block (k)
  const c = accessTime;
  const m = writeTime;
  const k = blockSize;
  // Miss penalty: NLT checks the cache, loads the whole block into the cache, then reads the word from the cache.
  //               LT checks the cache, and the word goes straight from memory to the CPU.
  const missPenalty = readPolicy === "NLT" ? c + k * m + c : c + m;
  const averageTime = hitRate * c + missRate * missPenalty;
  // Total time: every hit reads the block's k words from cache, every miss loads k words (memory + cache).
  // NLT adds one more cache read per miss, because the CPU gets the word from the cache after the block is loaded.
  const totalTime = readPolicy === "NLT"
    ? hits * k * c + misses * k * (c + m) + misses * c
    : hits * k * c + misses * k * (c + m);

  return {
    total: total,
    hits: hits,
    misses: misses,
    hitRate: hitRate,
    missRate: missRate,
    averageTime: averageTime,
    totalTime: totalTime
  };
}
