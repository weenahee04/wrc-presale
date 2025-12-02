#!/usr/bin/env node

/**
 * Generate a secure JWT secret for production
 */

const crypto = require('crypto');

console.log('\n🔐 JWT Secret Generator\n');

// Generate a cryptographically secure random string
const secret = crypto.randomBytes(32).toString('base64')
  .replace(/\+/g, '-')
  .replace(/\//g, '_')
  .replace(/=/g, '');

const timestamp = new Date().getFullYear();
const prefix = 'wrc-prod-jwt';
const finalSecret = `${prefix}-${secret}-${timestamp}`;

console.log('Generated JWT Secret:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`\x1b[32m${finalSecret}\x1b[0m`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('Add this to Netlify Environment Variables:');
console.log(`\x1b[36mJWT_SECRET=${finalSecret}\x1b[0m\n`);

console.log('⚠️  Security Tips:');
console.log('   1. Never commit this secret to Git');
console.log('   2. Store it securely (password manager)');
console.log('   3. Use a different secret for each environment');
console.log('   4. Rotate regularly (every 3-6 months)');
console.log('   5. If compromised, generate a new one immediately\n');

// Also show backup format
console.log('📝 Backup Format (save securely):');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`Date: ${new Date().toISOString()}`);
console.log(`Environment: Production`);
console.log(`Project: WRC Presale`);
console.log(`JWT_SECRET: ${finalSecret}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
