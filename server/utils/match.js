const STOP = new Set('the a an and or of to in on at is it my i was with for from this that have has lost found near'.split(' '));
const words = (s = '') =>
  new Set(s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));

// Returns keywords shared between two items (title + description)
exports.sharedKeywords = (a, b) => {
  const A = words(`${a.title} ${a.description}`);
  const B = words(`${b.title} ${b.description}`);
  return [...A].filter(w => B.has(w));
};
