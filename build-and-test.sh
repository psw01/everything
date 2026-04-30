#!/bin/bash
echo "Installing dependencies..."
npm install
echo "Running tests..."
npm test -- --run
echo "Building project..."
npm run build
echo "Build complete! You can run the project with 'python -m http.server -d dist'"
