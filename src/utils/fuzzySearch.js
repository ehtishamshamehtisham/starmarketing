/**
 * Typo-tolerant fuzzy search utility (client-side Elasticsearch-style matching)
 * Handles misspellings, missing/swapped letters, joined words, and partial queries.
 */

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function damerauLevenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

function maxTyposFor(len) {
  if (len <= 2) return 0;
  if (len <= 5) return 1;
  return 2;
}

function scoreTokenAgainstWords(qToken, words, joinedText) {
  if (!qToken) return 0;

  // Direct substring match in joined text (handles "tubelight" -> "tube light")
  if (qToken.length >= 3 && joinedText.includes(qToken)) {
    return 90;
  }

  let best = 0;
  const allowed = maxTyposFor(qToken.length);

  for (const word of words) {
    if (word === qToken) return 100;
    if (word.startsWith(qToken)) {
      best = Math.max(best, 85);
      continue;
    }
    if (word.includes(qToken) && qToken.length >= 3) {
      best = Math.max(best, 75);
      continue;
    }

    if (allowed > 0 && Math.abs(word.length - qToken.length) <= allowed) {
      const dist = damerauLevenshtein(qToken, word);
      if (dist <= allowed) {
        best = Math.max(best, 70 - dist * 18);
      }
    }

    // Prefix typo check for longer target words (e.g. "inducton" vs "induction")
    if (allowed > 0 && word.length > qToken.length && qToken.length >= 4) {
      const prefix = word.slice(0, qToken.length);
      const dist = damerauLevenshtein(qToken, prefix);
      if (dist <= 1) {
        best = Math.max(best, 60);
      }
    }
  }

  return best;
}

/**
 * Scores a searchable text string (or array of fields) against a user query.
 * Returns 0 if no reasonable match, or a positive score (>0) ranked highest-first.
 */
export function scoreFuzzyMatch(query, fields) {
  const qNorm = normalize(query);
  if (!qNorm) return 1;

  const combined = normalize(Array.isArray(fields) ? fields.join(" ") : fields);
  if (!combined) return 0;

  if (combined.includes(qNorm)) {
    return combined.startsWith(qNorm) ? 120 : 105;
  }

  const joined = combined.replace(/\s+/g, "");
  const qJoined = qNorm.replace(/\s+/g, "");
  if (qJoined.length >= 3 && joined.includes(qJoined)) {
    return 98;
  }

  const qTokens = qNorm.split(" ").filter(Boolean);
  const targetWords = combined.split(" ").filter(Boolean);
  if (qTokens.length === 0 || targetWords.length === 0) return 0;

  let totalScore = 0;
  let matchedTokens = 0;

  for (const qt of qTokens) {
    const tokenScore = scoreTokenAgainstWords(qt, targetWords, joined);
    if (tokenScore > 0) {
      matchedTokens++;
      totalScore += tokenScore;
    }
  }

  // Require all tokens to match when query has 1-2 words, or majority for 3+ words
  const minRequired = qTokens.length <= 2 ? qTokens.length : Math.ceil(qTokens.length * 0.65);
  if (matchedTokens < minRequired) return 0;

  return totalScore / qTokens.length;
}
