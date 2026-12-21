/** Escape handlers in open order; only the newest (topmost) one should react. */
const stack: symbol[] = [];

export function pushEscape(): symbol {
  const id = Symbol("escape");
  stack.push(id);
  return id;
}

export function popEscape(id: symbol): void {
  const i = stack.indexOf(id);
  if (i !== -1) stack.splice(i, 1);
}

export function isTopEscape(id: symbol): boolean {
  return stack[stack.length - 1] === id;
}
