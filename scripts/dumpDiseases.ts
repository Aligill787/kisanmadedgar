const Module = require('module');
const originalRequire = Module.prototype.require;
Module.prototype.require = function(id: string) {
  if (id.endsWith('.jpg') || id.endsWith('.jfif') || id.endsWith('.png')) {
    return id; // mock the image requirement
  }
  return originalRequire.apply(this, arguments);
};

const { diseaseDatabase } = require('../src/data/diseaseDatabase.ts');
const fs = require('fs');

fs.writeFileSync('temp_diseases.json', JSON.stringify(diseaseDatabase, null, 2));
console.log('Successfully dumped', diseaseDatabase.length, 'diseases');
