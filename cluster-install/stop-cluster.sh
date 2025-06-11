#!/bin/sh

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Error: .env file not found in current directory"
    exit 1
fi

# Source the .env file to get the KCM_DIRECTORY variable
source .env

# Check if KCM_DIRECTORY is set
if [ -z "$KCM_DIRECTORY" ]; then
    echo "Error: KCM_DIRECTORY variable not found in .env file"
    exit 1
fi

# Check if the directory exists
if [ ! -d "$KCM_DIRECTORY" ]; then
    echo "Error: KCM_DIRECTORY '$KCM_DIRECTORY' does not exist"
    exit 1
fi

# Change to the KCM directory and run the make commands
cd "$KCM_DIRECTORY" || exit 1
echo "Running make commands in $KCM_DIRECTORY"
make dev-mcluster-delete
make dev-destroy 