#!/usr/bin/env node

/**
 * Pre-deployment Production Readiness Check
 * Run this script before deploying to production
 */

const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

console.log('\n' + colors.cyan + '🚀 WRC Production Deployment Checklist' + colors.reset);
console.log(colors.cyan + '========================================\n' + colors.reset);

const questions = [
  {
    id: 'wallet',
    question: 'Have you created a MAINNET wallet for receiving SOL?',
    critical: true
  },
  {
    id: 'firebase',
    question: 'Have you created a NEW Firebase project for production?',
    critical: true
  },
  {
    id: 'jwt',
    question: 'Have you generated a NEW strong JWT_SECRET (>32 chars)?',
    critical: true
  },
  {
    id: 'env_vars',
    question: 'Have you set all Netlify environment variables for production?',
    critical: true,
    details: 'Required: JWT_SECRET, FIREBASE_SERVICE_ACCOUNT, SOLANA_NETWORK=mainnet-beta, PROJECT_WALLET, ADMIN_WALLETS'
  },
  {
    id: 'network',
    question: 'Have you set SOLANA_NETWORK=mainnet-beta in Netlify?',
    critical: true
  },
  {
    id: 'firestore_config',
    question: 'Have you created config/presale document in Firestore with mainnet-beta network?',
    critical: true
  },
  {
    id: 'security_rules',
    question: 'Have you set up Firebase Security Rules?',
    critical: true
  },
  {
    id: 'test_purchase',
    question: 'Have you tested a small purchase on MAINNET?',
    critical: true
  },
  {
    id: 'backup',
    question: 'Have you backed up the Firebase service account key securely?',
    critical: true
  },
  {
    id: 'monitoring',
    question: 'Have you set up monitoring alerts?',
    critical: false
  },
  {
    id: 'rate_limit',
    question: 'Have you enabled rate limiting in the API?',
    critical: false
  },
  {
    id: 'emergency_plan',
    question: 'Do you know how to emergency-stop the presale?',
    critical: true,
    details: 'Set presaleActive=false in Firebase config/presale'
  }
];

let currentQuestion = 0;
let criticalPassed = 0;
let totalCritical = questions.filter(q => q.critical).length;
let optionalPassed = 0;
let totalOptional = questions.filter(q => !q.critical).length;

function askQuestion() {
  if (currentQuestion >= questions.length) {
    showResults();
    return;
  }

  const q = questions[currentQuestion];
  const prefix = q.critical ? colors.red + '🔴 CRITICAL' + colors.reset : colors.yellow + '⚠️  OPTIONAL' + colors.reset;
  
  console.log(`\n${prefix} [${currentQuestion + 1}/${questions.length}]`);
  console.log(colors.blue + q.question + colors.reset);
  
  if (q.details) {
    console.log(colors.magenta + '   ℹ️  ' + q.details + colors.reset);
  }

  rl.question(colors.green + 'Answer (yes/no): ' + colors.reset, (answer) => {
    const isYes = answer.toLowerCase().trim() === 'yes' || answer.toLowerCase().trim() === 'y';
    
    if (isYes) {
      console.log(colors.green + '   ✅ Passed' + colors.reset);
      if (q.critical) criticalPassed++;
      else optionalPassed++;
    } else {
      console.log(colors.red + '   ❌ Not completed' + colors.reset);
      if (q.critical) {
        console.log(colors.red + '   ⚠️  This is CRITICAL for production!' + colors.reset);
      }
    }

    currentQuestion++;
    askQuestion();
  });
}

function showResults() {
  console.log('\n' + colors.cyan + '========================================' + colors.reset);
  console.log(colors.cyan + '📊 Results Summary' + colors.reset);
  console.log(colors.cyan + '========================================\n' + colors.reset);

  console.log(colors.red + `🔴 Critical Items: ${criticalPassed}/${totalCritical}` + colors.reset);
  console.log(colors.yellow + `⚠️  Optional Items: ${optionalPassed}/${totalOptional}` + colors.reset);

  console.log('\n');

  if (criticalPassed === totalCritical) {
    console.log(colors.green + '✅ All critical items completed!' + colors.reset);
    console.log(colors.green + '✅ You are READY for production deployment!' + colors.reset);
    console.log('\n' + colors.blue + 'Next steps:' + colors.reset);
    console.log('   1. npm run build');
    console.log('   2. netlify deploy --prod');
    console.log('   3. Test immediately after deployment');
  } else {
    console.log(colors.red + '❌ STOP! You are NOT ready for production!' + colors.reset);
    console.log(colors.red + `❌ Missing ${totalCritical - criticalPassed} critical item(s)` + colors.reset);
    console.log('\n' + colors.yellow + 'Please complete all critical items before deploying.' + colors.reset);
    console.log(colors.yellow + 'See docs/PRODUCTION_DEPLOYMENT.md for detailed instructions.' + colors.reset);
  }

  if (optionalPassed < totalOptional) {
    console.log('\n' + colors.yellow + `⚠️  Note: ${totalOptional - optionalPassed} optional item(s) not completed.` + colors.reset);
    console.log(colors.yellow + '   These are recommended but not required.' + colors.reset);
  }

  console.log('\n' + colors.cyan + '========================================\n' + colors.reset);

  rl.close();
  process.exit(criticalPassed === totalCritical ? 0 : 1);
}

// Start
console.log(colors.yellow + '⚠️  This checklist ensures you are ready for MAINNET deployment.' + colors.reset);
console.log(colors.yellow + '⚠️  Answer honestly - your users\' funds depend on it!\n' + colors.reset);

askQuestion();
