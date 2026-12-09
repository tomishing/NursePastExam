import type { Card } from "../types/card.ts";

/** Normalises full-width/half-width forms and case, so "ＷＨＯ" matches "who" and "｜" becomes "|". */
export function normalise(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}

type Node =
  | { kind: "term"; text: string }
  | { kind: "not"; child: Node }
  | { kind: "and" | "or"; children: Node[] };

const OR = new Set(["or", "|"]);
const AND = new Set(["and", "&"]);

/**
 * Parses a search query. Spaces and AND mean "all of", OR (or |) means "any of", a leading "-" excludes
 * a word or a parenthesised group, and parentheses group. A "-" inside a word (as in card IDs) is literal.
 * AND binds tighter than OR, so "A B OR C" is "(A and B) or C". The parser is forgiving: dangling
 * operators and unbalanced parentheses are ignored so a half-typed query still filters sensibly.
 * Returns null for an empty query.
 */
export function parseSearch(query: string): Node | null {
  const tokens = normalise(query).match(/[()|&]|[^\s()|&]+/g) ?? [];
  let pos = 0;
  const peek = (): string | undefined => tokens[pos];

  const combine = (kind: "and" | "or", nodes: Node[]): Node | null =>
    nodes.length <= 1 ? (nodes[0] ?? null) : { kind, children: nodes };

  function parseOr(): Node | null {
    const branches: Node[] = [];
    for (;;) {
      const branch = parseAnd();
      if (branch) branches.push(branch);
      const next = peek();
      if (next !== undefined && OR.has(next)) pos++;
      else return combine("or", branches);
    }
  }

  function parseAnd(): Node | null {
    const parts: Node[] = [];
    for (let token = peek(); token !== undefined; token = peek()) {
      if (OR.has(token) || token === ")") break;
      pos++;
      if (AND.has(token)) continue;
      if (token === "(") {
        const group = parseGroup();
        if (group) parts.push(group);
      } else if (token === "-") {
        // "-(...)" excludes a group; a lone "-" (still being typed) is ignored.
        if (peek() !== "(") continue;
        pos++;
        const group = parseGroup();
        if (group) parts.push({ kind: "not", child: group });
      } else if (token.startsWith("-")) {
        parts.push({ kind: "not", child: { kind: "term", text: token.slice(1) } });
      } else {
        parts.push({ kind: "term", text: token });
      }
    }
    return combine("and", parts);
  }

  /** Parses the inside of a group whose "(" has been consumed, and its ")" if present. */
  function parseGroup(): Node | null {
    const group = parseOr();
    if (peek() === ")") pos++;
    return group;
  }

  const top: Node[] = [];
  while (pos < tokens.length) {
    const node = parseOr();
    if (node) top.push(node);
    if (peek() === ")") pos++; // stray closing parenthesis
  }
  return combine("and", top);
}

function evaluate(node: Node, haystack: string): boolean {
  if (node.kind === "term") return haystack.includes(node.text);
  if (node.kind === "not") return !evaluate(node.child, haystack);
  return node.kind === "and"
    ? node.children.every((child) => evaluate(child, haystack))
    : node.children.some((child) => evaluate(child, haystack));
}

/** True when the card's ID, question, choices, answer or explanation satisfy the query (see parseSearch). */
export function matchesSearch(card: Card, query: string): boolean {
  const tree = parseSearch(query);
  if (!tree) return true;
  const haystack = normalise([card.id, card.question, ...card.choices, card.answerText, card.explanation].join("\n"));
  return evaluate(tree, haystack);
}
