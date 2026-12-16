import { toPrefixQuery } from './search-query.js';

describe('toPrefixQuery', () => {
  it.each([
    ['acessib', 'acessib:*'],
    ['  Node.js  básico ', 'Node:* & js:* & básico:*'],
    [`a' | !b <-> (c):*`, 'a:* & b:* & c:*'],
    ['!!!', ''],
  ])('turns %j into %j', (text, query) => {
    expect(toPrefixQuery(text)).toBe(query);
  });
});
