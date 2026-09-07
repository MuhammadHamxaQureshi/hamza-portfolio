/**
 * Vector Mathematics & Cosine Similarity for Recommendation Engine
 * Dimension: 1536 (OpenAI text-embedding-3-small compatible)
 */

export const VECTOR_DIMENSION = 1536;

/**
 * Calculates dot product of two vectors of equal length.
 */
export function dotProduct(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

/**
 * Calculates L2 Euclidean norm of a vector.
 */
export function vectorNorm(v: number[]): number {
  if (!v || v.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < v.length; i++) {
    sum += v[i] * v[i];
  }
  return Math.sqrt(sum);
}

/**
 * Calculates Cosine Similarity between two vectors: (A . B) / (||A|| * ||B||)
 * Returns standard bounded cosine similarity in [0.0, 1.0].
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length === 0 || b.length === 0) return 0;
  const normA = vectorNorm(a);
  const normB = vectorNorm(b);
  if (normA === 0 || normB === 0) return 0;

  const dot = dotProduct(a, b);
  const rawCos = dot / (normA * normB);
  return Math.max(0, Math.min(1, rawCos));
}

/**
 * Generates a deterministic high-dimensional embedding vector (1536 dimensions)
 * based on text semantics and word tokens, normalized to unit length.
 */
export function generateDeterministicEmbedding(text: string, tags: string[] = []): number[] {
  const combined = `${text.toLowerCase()} ${tags.map(t => t.toLowerCase()).join(' ')}`;
  const vector: number[] = new Array(VECTOR_DIMENSION).fill(0);
  
  // Hash words and create distributed representations
  const words = combined.split(/[\s,._-]+/).filter(w => w.length > 1);
  if (words.length === 0) {
    words.push('generic', 'item');
  }

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(i);
      hash |= 0;
    }
    
    // Spread word energy across deterministic coordinates in 1536-dim space
    const baseIndex = Math.abs(hash) % VECTOR_DIMENSION;
    const magnitude = 1.0 / Math.sqrt(wIdx + 1);
    
    for (let k = 0; k < 16; k++) {
      const coord = (baseIndex + k * 97) % VECTOR_DIMENSION;
      const phase = ((hash ^ (k * 2654435761)) % 1000) / 1000;
      vector[coord] += Math.sin(phase * Math.PI * 2) * magnitude;
    }
  }

  // Normalize to unit vector (L2 norm = 1)
  const norm = vectorNorm(vector);
  if (norm > 0) {
    for (let i = 0; i < VECTOR_DIMENSION; i++) {
      vector[i] /= norm;
    }
  }
  return vector;
}

/**
 * Computes weighted average / centroid of multiple vectors with time decay
 */
export function computeWeightedVectorCentroid(
  items: { vector: number[]; weight: number; daysAgo: number }[],
  halfLifeDays: number = 30
): number[] {
  if (items.length === 0) return new Array(VECTOR_DIMENSION).fill(0);
  
  const centroid = new Array(VECTOR_DIMENSION).fill(0);
  let totalWeight = 0;

  for (const item of items) {
    // Exponential decay: e^(-lambda * t) where lambda = ln(2) / halfLife
    const decayFactor = Math.pow(0.5, item.daysAgo / halfLifeDays);
    const effectiveWeight = item.weight * decayFactor;

    for (let i = 0; i < VECTOR_DIMENSION; i++) {
      centroid[i] += (item.vector[i] || 0) * effectiveWeight;
    }
    totalWeight += effectiveWeight;
  }

  if (totalWeight > 0) {
    for (let i = 0; i < VECTOR_DIMENSION; i++) {
      centroid[i] /= totalWeight;
    }
  }

  // Unit normalize centroid
  const norm = vectorNorm(centroid);
  if (norm > 0) {
    for (let i = 0; i < VECTOR_DIMENSION; i++) {
      centroid[i] /= norm;
    }
  }
  return centroid;
}
