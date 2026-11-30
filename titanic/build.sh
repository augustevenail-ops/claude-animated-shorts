cd "$(dirname "$0")" && npx esbuild src/main.ts --bundle --format=iife --outfile=bundle.js --log-level=warning
