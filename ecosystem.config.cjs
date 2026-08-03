/**
 * PM2 process file for develop / staging (npm run start:dev).
 *
 * Usage:
 *   PM2_APP_NAME=template-api_develop pm2 start ecosystem.config.cjs
 *   pm2 reload ecosystem.config.cjs --update-env
 */
const appName = process.env.PM2_APP_NAME || 'template-api';

module.exports = {
  apps: [
    {
      name: appName,
      cwd: __dirname,
      script: 'npm',
      args: 'run start:dev',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      time: true,
      env: {
        NODE_ENV: process.env.NODE_ENV || 'development',
      },
    },
  ],
};
