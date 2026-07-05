#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/.."
node scripts/db-init.js --reset --seed --force-reset
