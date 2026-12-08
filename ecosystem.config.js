module.exports = {
  apps: [
    {
      name: 'cinemahub',
      script: 'npm',
      args: 'start',
      cwd: './', // Current working directory
      instances: 1, // Only one instance to save RAM
      autorestart: true,
      watch: false,
      max_memory_restart: '800M', // Restart if it ever hits 800MB (prevent VPS freeze)
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
