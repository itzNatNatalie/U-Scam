import {readFile, writeFile} from 'node:fs/promises';
const source = await readFile(new URL('../vendor/public_suffix_list.dat', import.meta.url), 'utf8');
const rules = source.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('//')).map(rule => {
  const prefix = rule.startsWith('!') ? '!' : rule.startsWith('*.') ? '*.' : '';
  return prefix + new URL('https://' + rule.slice(prefix.length)).hostname;
});
await writeFile(new URL('../public/domain-rules.js', import.meta.url),
  '/* Public Suffix List, https://publicsuffix.org/list/ . Mozilla Public License 2.0.\n' +
  ' * Generated from vendor/public_suffix_list.dat; includes private suffixes. */\n' +
  'globalThis.UScamDomainRules = ' + JSON.stringify(rules) + ';\n');
console.log(`Prepared ${rules.length} domain suffix rules.`);
