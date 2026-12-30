/**
 * Düzeltme örnekleri; panel ve rapor aynı metni kullanır. Hedefin gerçek kodu
 * bilinmez, bu yüzden arayüzde her zaman "örnek" olarak sunulur.
 */

import type { Method } from "./findings.ts";

export interface FixExample {
  before: string;
  after: string;
}

const QUERY: FixExample = {
  before: 'db.all("SELECT * FROM products WHERE name = \'" + q + "\'")',
  after: 'db.all("SELECT * FROM products WHERE name = ?", [q])',
};

export const FIX_EXAMPLES: Record<Method, FixExample> = {
  error_based: QUERY,
  boolean_based: QUERY,
  union_based: QUERY,
  auth_bypass: {
    before: 'db.get("SELECT * FROM users WHERE name = \'" + name + "\' AND pass = \'" + pass + "\'")',
    after: 'const user = await db.get("SELECT * FROM users WHERE name = ?", [name])\nconst ok = user && await bcrypt.compare(pass, user.hash)',
  },
  dom_execution_reflected: {
    before: "result.innerHTML = input",
    after: "result.textContent = input",
  },
  dom_execution_stored: {
    before: "comment.innerHTML = saved.text",
    after: "comment.textContent = saved.text",
  },
  dom_execution: {
    before: 'const value = new URLSearchParams(location.search).get("status")\nbox.innerHTML = value',
    after: 'const value = new URLSearchParams(location.search).get("status")\nbox.textContent = value',
  },
};
