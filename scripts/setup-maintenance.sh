#!/bin/bash
# ==========================================================
# CinemaHub Automated Server Maintenance Script
# Run this script ONCE on your Ubuntu server to prevent 
# disk space crashes from PM2 logs and Next.js caching.
# ==========================================================

echo "Starting CinemaHub Server Maintenance Setup..."

# 1. Install and Configure PM2 Log Rotation
echo "Installing pm2-logrotate..."
pm2 install pm2-logrotate

echo "Configuring pm2-logrotate limits..."
# Keep max 3 compressed logs
pm2 set pm2-logrotate:retain 3
# Compress logs to save massive amounts of space
pm2 set pm2-logrotate:compress true
# Rotate when a log file hits 50MB (instead of 10GB)
pm2 set pm2-logrotate:max_size 50M
# Rotate every day at midnight just in case
pm2 set pm2-logrotate:rotateInterval '0 0 * * *'

# 2. Set up Next.js Cache Pruning Cron Job
echo "Setting up Next.js Cache Cron Job..."

# Define the cache directory path based on standard installation
CACHE_DIR="/opt/cinemahub/.next/cache"

# Create a cron job that runs daily at 3:00 AM
# It finds and deletes any Next.js cache files older than 2 days
CRON_CMD="0 3 * * * find ${CACHE_DIR} -type f -mtime +2 -delete"

# Check if the cron job already exists to avoid duplicates
(crontab -l 2>/dev/null | grep -F "${CRON_CMD}") || (
    # If not found, add it
    (crontab -l 2>/dev/null; echo "${CRON_CMD}") | crontab -
    echo "Cron job added successfully."
)

echo "Saving PM2 configuration..."
pm2 save

echo "=========================================================="
echo "Setup Complete! Your server is now protected against:"
echo "1. Infinite PM2 log growth"
echo "2. Infinite Next.js cache bloat"
echo "=========================================================="
