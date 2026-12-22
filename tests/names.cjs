// node tests/names.cjs: name filter of docs/js/net.js. BAD must be refused, GOOD must pass.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../docs/js/net.js'), 'utf8');
const a = src.indexOf('const BAD = ['), b = src.indexOf('export const profile');
const rude = new Function(src.slice(a, b).replace(/export /g, '') + ';return rudeName;')();
const BAD = ['Niggers', 'nigga', 'niggaaaaaas', 'niga', 'negro', 'zenci', 'zinci', 'niggiii', 'nigger', 'NIGGER', 'NİGGA', 'nıgga', 'n1gga', 'n1gg3r', 'n!gger', 'n.i.g.g.e.r', 'n i g g a', 'ni gga', 'nig ger', 'nigg', 'nig', 'nigs', 'nigas', 'niqqa', 'niqqer', 'ni99a', 'nigg4', 'nigguh', 'nigglet', 'nignog', 'xXniggaXx', 'thenigga', 'niggar', 'nygga', 'negros', 'negra', 'negrito', 'neger', 'zenciler', 'zenciii', 'ZENCİ', 'z3nci', 'z e n c i', 'karazenci', 'zencı', 'zincii', 'orospu', 'sik'];
const GOOD = ['Martı 4821', 'Nigar', 'Nigâr', 'nigar88', 'Nigeria', 'Shinigami', 'Onigashima', 'Yeni Gamer', 'yenigamer', 'Deni Göksu', 'Beni Gör', 'Nigora', 'Nigina', 'Nigel', 'Enigma', 'Knight', 'night owl', 'Niğde', 'Montenegro', 'Monte Negro', 'Negroni', 'Zincir', 'zincirli', 'Benzinci', 'Düzenci', 'Zencefil', 'TonyGamer', 'Toni99', 'Weniger', 'Onigiri', 'Rene Grande', 'Arda', 'Penguu', 'tunag', 'Subhaneke', 'Nika', 'Deniz', 'Integral'];
let bad = 0;
for (const n of BAD) if (!rude(n)) { bad++; console.log('FAIL passes but should not: ' + n); }
for (const n of GOOD) if (rude(n)) { bad++; console.log('FAIL refused but is fine: ' + n); }
console.log(bad ? `NAMES FAIL (${bad})` : `NAMES OK (${BAD.length} refused, ${GOOD.length} pass)`); process.exit(bad ? 1 : 0);
