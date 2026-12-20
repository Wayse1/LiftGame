export const FLOOR_THEMES = [
  { name: 'Welcome Lobby', icon: '🏛️', color: '#f7c873' },
  { name: 'Ice Cream Shop', icon: '🍦', color: '#74d9dc' },
  { name: 'Toy Store', icon: '🧸', color: '#ff8c8c' },
  { name: 'Pizza Restaurant', icon: '🍕', color: '#ef9f5a' },
  { name: 'Indoor Playground', icon: '🎈', color: '#79d08d' },
  { name: 'Aquarium', icon: '🐠', color: '#58b6d8' },
  { name: 'Candy Shop', icon: '🍭', color: '#d997d3' },
  { name: 'Cinema', icon: '🎬', color: '#ef6c72' },
  { name: 'Dinosaur Park', icon: '🦕', color: '#75bd86' },
  { name: 'Rooftop Amusement Park', icon: '🎡', color: '#69b9ed' },
  { name: 'McDonalds', icon: '🍟', color: '#ef3e42' },
  { name: 'Yoyoland Play Area', icon: '🛝', color: '#9d87d8' },
  { name: 'Car Wash', icon: '🚗', color: '#63bdd8' },
];

export function themeForFloor(floor) {
  if (floor <= 12) return FLOOR_THEMES[floor];
  const extras = [
    { name: `Cloud Garden ${floor}`, icon: '🌼', color: '#79c48c' },
    { name: `Space Adventure ${floor}`, icon: '🚀', color: '#6f79c9' },
    { name: `Ocean World ${floor}`, icon: '🐳', color: '#50afcf' },
    { name: `Magic Library ${floor}`, icon: '📚', color: '#d4a95f' },
  ];
  return extras[(floor - 13) % extras.length];
}

export function generateQuestion(target) {
  if (!Number.isInteger(target) || target < 0 || target > 50) {
    throw new Error('Target floor must be an integer from 0 to 50.');
  }

  const templates = [];

  // Addition: known + missing = target or missing + known = target.
  const knownAdd = target === 0 ? 0 : Math.floor(Math.random() * (target + 1));
  const missingAdd = target - knownAdd;
  templates.push(
    { left: knownAdd, operation: '+', right: '?', answer: missingAdd, target, display: `${knownAdd} + ? = ${target}` },
    { left: '?', operation: '+', right: knownAdd, answer: missingAdd, target, display: `? + ${knownAdd} = ${target}` },
  );

  // Subtraction: minuend - missing = target.
  const minuend = target + Math.floor(Math.random() * (50 - target + 1));
  templates.push({
    left: minuend,
    operation: '-',
    right: '?',
    answer: minuend - target,
    target,
    display: `${minuend} - ? = ${target}`,
  });

  // Subtraction: missing - subtrahend = target.
  const subtrahend = Math.floor(Math.random() * (51 - target));
  templates.push({
    left: '?',
    operation: '-',
    right: subtrahend,
    answer: target + subtrahend,
    target,
    display: `? - ${subtrahend} = ${target}`,
  });

  return templates[Math.floor(Math.random() * templates.length)];
}
