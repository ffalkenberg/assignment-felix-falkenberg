#!/bin/bash
set -euo pipefail

echo "Running health checks..."

# Check each service endpoint
for url in foo.localhost bar.localhost; do
  # Retry up to 3 times
  for i in {1..3}; do
    if timeout 40 bash -c "until curl -s $url | grep -q ${url%%.*}; do sleep 2; done"; then
      echo "✅ $url OK"
      break
    elif [ $i -eq 3 ]; then
      echo "❌ $url failed"
      exit 1
    else
      sleep 2  # Brief retry delay
    fi
  done
done
