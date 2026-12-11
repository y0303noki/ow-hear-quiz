import fs from 'fs';

const data = JSON.parse(fs.readFileSync('data/quiz-data.json', 'utf-8'));

console.log('=== Current Q1 Structure Analysis ===\n');

// Count heroes by VALORANT role
const roleCount = {};
const roleToHeroes = {};

for (const hero of data.heroes) {
  const valRole = hero.profile.q1;
  if (!roleCount[valRole]) {
    roleCount[valRole] = 0;
    roleToHeroes[valRole] = [];
  }
  roleCount[valRole]++;
  roleToHeroes[valRole].push({
    id: hero.id,
    name: hero.name_ja,
    owRole: hero.role,
    archetype: hero.profile.q2
  });
}

console.log('Heroes by VALORANT role:');
for (const [role, count] of Object.entries(roleCount).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${role}: ${count} heroes`);
}

console.log('\n=== Archetype Distribution per Role ===\n');
for (const role of ['duelist', 'initiator', 'controller', 'sentinel']) {
  const heroes = roleToHeroes[role] || [];
  const archetypes = {};
  
  for (const h of heroes) {
    if (!archetypes[h.archetype]) archetypes[h.archetype] = [];
    archetypes[h.archetype].push(h.name);
  }
  
  console.log(`${role} (${heroes.length} heroes):`);
  for (const [arch, names] of Object.entries(archetypes).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  ${arch}: ${names.length} - ${names.join(', ')}`);
  }
  console.log();
}

console.log('\n=== OW Role Distribution per VALORANT Role ===\n');
for (const role of ['duelist', 'initiator', 'controller', 'sentinel']) {
  const heroes = roleToHeroes[role] || [];
  const owRoles = {};
  
  for (const h of heroes) {
    if (!owRoles[h.owRole]) owRoles[h.owRole] = [];
    owRoles[h.owRole].push(h.name);
  }
  
  console.log(`${role} (${heroes.length} heroes):`);
  for (const [owRole, names] of Object.entries(owRoles).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  OW ${owRole}: ${names.length} - ${names.join(', ')}`);
  }
  console.log();
}
