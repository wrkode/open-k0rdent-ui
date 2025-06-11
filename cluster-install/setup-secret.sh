#!/bin/sh

# Check if the secret exists
if ! kubectl get secret kcm-controller-manager-secret -n kcm-system > /dev/null 2>&1; then
    echo "Secret does not exist. Creating..."
    kubectl create -f - <<EOF
apiVersion: v1
kind: Secret
metadata:
  name: kcm-controller-manager-secret
  namespace: kcm-system
  annotations:
    kubernetes.io/service-account.name: kcm-controller-manager
type: kubernetes.io/service-account-token
EOF
else
    echo "Secret already exists - retrieving!"
fi

# Get the token from the secret
TOKEN=$(kubectl get secret kcm-controller-manager-secret -n kcm-system -o jsonpath='{.data.token}' | base64 --decode)

# Check if token was retrieved
if [ -z "$TOKEN" ]; then
    echo "Error: Failed to retrieve token from secret"
    exit 1
fi

# Set the environment variable
export SERVICE_ACCOUNT_BEARER_TOKEN="$TOKEN"

# Update .env.local
if [ -f ../.env.local ]; then
    # Create a temporary file without the token line
    grep -v "^SERVICE_ACCOUNT_BEARER_TOKEN=" ../.env.local > ../.env.local.tmp
    # Add the new token line
    echo "SERVICE_ACCOUNT_BEARER_TOKEN=$TOKEN" >> ../.env.local.tmp
    # Replace the original file
    mv ../.env.local.tmp ../.env.local
else
    # Create new file if it doesn't exist
    echo "SERVICE_ACCOUNT_BEARER_TOKEN=$TOKEN" > ../.env.local
fi

echo "Token has been set and saved to .env.local" 