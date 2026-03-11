import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function logTest(name: string, passed: boolean, error?: string) {
  results.push({ name, passed, error });
  console.log(`${passed ? '✅ PASS' : '❌ FAIL'} - ${name}`);
  if (error) {
    console.log(`   ${error}`);
  }
}

function expectFile(filePath: string, label: string) {
  const exists = fs.existsSync(filePath);
  logTest(label, exists, exists ? undefined : `Missing: ${filePath}`);
  return exists;
}

async function run() {
  console.log('\n=== EliteClub Membership Local Sanity Check ===\n');

  const buildDir = path.join(__dirname, 'build');
  const abiDir = path.join(__dirname, 'abis');
  const srcDir = path.join(__dirname, 'src', 'membership');

  expectFile(path.join(__dirname, 'package.json'), 'package.json exists');
  expectFile(path.join(__dirname, 'asconfig.json'), 'asconfig.json exists');
  expectFile(path.join(__dirname, 'deploy.ts'), 'deploy.ts exists');
  expectFile(path.join(__dirname, 'interact.ts'), 'interact.ts exists');

  expectFile(path.join(srcDir, 'index.ts'), 'membership index exists');
  expectFile(path.join(srcDir, 'MembershipContract.ts'), 'MembershipContract exists');

  const wasmExists = expectFile(path.join(buildDir, 'MembershipContract.wasm'), 'MembershipContract.wasm exists');
  const watExists = expectFile(path.join(buildDir, 'MembershipContract.wat'), 'MembershipContract.wat exists');
  const abiExists = expectFile(path.join(abiDir, 'MembershipContract.abi.json'), 'Membership ABI exists');
  const dtsExists = expectFile(path.join(abiDir, 'MembershipContract.d.ts'), 'Membership typings exist');

  if (wasmExists) {
    const stats = fs.statSync(path.join(buildDir, 'MembershipContract.wasm'));
    logTest('Membership wasm not empty', stats.size > 0, `Size: ${stats.size} bytes`);
  }

  if (watExists) {
    const stats = fs.statSync(path.join(buildDir, 'MembershipContract.wat'));
    logTest('Membership wat not empty', stats.size > 0, `Size: ${stats.size} bytes`);
  }

  if (abiExists) {
    try {
      const abi = JSON.parse(fs.readFileSync(path.join(abiDir, 'MembershipContract.abi.json'), 'utf8'));
      const methods = (abi.functions || []).map((item: { name: string }) => item.name);
      const required = ['stake', 'unstake', 'getTier', 'getVotingWeight', 'getStake', 'getTotalStaked', 'isMember'];
      for (const method of required) {
        logTest(`ABI contains ${method}`, methods.includes(method));
      }
    } catch (error) {
      logTest('ABI is valid JSON', false, String(error));
    }
  }

  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    logTest('MNEMONIC configured', /MNEMONIC=.+/.test(envContent) && !envContent.includes('your twelve word mnemonic phrase here'));
    logTest('MEMBERSHIP_CONTRACT key exists in .env', /MEMBERSHIP_CONTRACT=.*/.test(envContent));
  } else {
    logTest('.env exists', false, 'Create .env before deploy/interact');
  }

  const failed = results.filter((item) => !item.passed).length;
  const passed = results.length - failed;

  console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
