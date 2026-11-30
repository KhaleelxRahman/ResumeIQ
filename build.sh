#!/usr/bin/env bash
set -euo pipefail

# Render build fallback when Root Directory is not set to backend
if [ -d "backend" ]; then
  cd backend
fi

bash ./build.sh
