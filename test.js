// Guards the admission form's phone pattern: one typo there stops every submission.
const { readFileSync } = require('node:fs');
const pat = /pattern="([^"]+)"/.exec(readFileSync(__dirname + '/index.html', 'utf8'))[1];
const re = new RegExp(`^(?:${pat})$`, 'v');
const cases = [
  ['01718784105', 1], ['8801718784105', 1], ['+8801718784105', 1], ['০১৭১৮৭৮৪১০৫', 1], ['01912345678', 1],
  ['01234567890', 0], ['017123456', 0], ['abc', 0], ['', 0],
];
for (const [v, want] of cases) {
  if (re.test(v) !== !!want) throw new Error(`phone pattern should ${want ? 'accept' : 'reject'} ${JSON.stringify(v)}`);
}
console.log(`phone pattern OK (${cases.length} cases)`);
