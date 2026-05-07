const { execSync } = require('child_process');
try {
  console.log(execSync('npx jest', { encoding: 'utf8', stdio: 'pipe' }));
} catch (e) {
  console.log('--- STDOUT ---');
  console.log(e.stdout);
  console.log('--- STDERR ---');
  console.log(e.stderr);
}
