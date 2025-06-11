#!/bin/sh

set -e

echo "🚀 Starting cluster installation..."

# Load environment variables from .env file
if [ -f .env ]; then
    echo "📝 Loading environment variables from .env file..."
    export $(grep -v '^#' .env | sed "s|~|$HOME|g" | xargs)
fi

# Check prerequisites
echo "🔍 Checking prerequisites..."
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed. Please install it first."
    exit 1
fi

if ! command -v kind &> /dev/null; then
    echo "❌ kind is not installed. Please install it first."
    exit 1
fi

# Check AWS credentials
echo "🔍 Checking AWS credentials..."
if [ -z "$AWS_ACCESS_KEY_ID" ] || [ -z "$AWS_SECRET_ACCESS_KEY" ] || [ -z "$AWS_SESSION_TOKEN" ]; then
    echo "❌ AWS credentials not set. Please set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_SESSION_TOKEN."
    exit 1
fi

# Check if AWS_REGION is set
if [ -z "$AWS_REGION" ]; then
    echo "❌ AWS_REGION is not set. Please set it with: export AWS_REGION=<region>"
    exit 1
fi

# Check if kcm directory exists
if [ ! -d "$KCM_DIRECTORY" ]; then
    echo "❌ kcm directory not found at $KCM_DIRECTORY. Please check your KCM_DIRECTORY setting."
    exit 1
fi

# Install the cluster
echo "🏗️ Installing cluster..."

# get the current directory before moving to KCM_DIRECTORY
CLUSTER_INSTALL_DIRECTORY=$(pwd)

cd "$KCM_DIRECTORY"

make KIND_CONFIG_PATH="$CLUSTER_INSTALL_DIRECTORY/kind-config.yaml" dev-apply

# Wait for pods to be ready
echo "⏳ Waiting for pods to be ready..."
while true; do
    POD_COUNT=$(kubectl -n kcm-system get pod | grep -c "Running")
    if [ "$POD_COUNT" -ge 7 ]; then
        break
    fi
    echo "Waiting for pods to be ready... (${POD_COUNT}/7)"
    sleep 10
done


# Apply cluster with user-specific suffix
echo "🌐 Applying cluster configuration..."
MAX_ATTEMPTS=10
ATTEMPT=1
while [ $ATTEMPT -le $MAX_ATTEMPTS ]; do
    echo "Attempt $ATTEMPT of $MAX_ATTEMPTS..."
    if make CLUSTER_NAME_SUFFIX=$(whoami) dev-mcluster-apply; then
        echo "✅ Cluster configuration applied successfully!"
        break
    fi
    
    if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
        echo "❌ Failed to apply cluster configuration after $MAX_ATTEMPTS attempts"
        exit 1
    fi
    
    echo "⏳ Waiting 15 seconds before retry..."
    sleep 15
    ATTEMPT=$((ATTEMPT + 1))
done

# Install CLI
echo "📦 Installing CLI..."
make cli-install

echo "🔑 Propagating credentials..."
# Propagate aws credentials
MAX_CRED_ATTEMPTS=1
CRED_ATTEMPT=1
while [ $CRED_ATTEMPT -le $MAX_CRED_ATTEMPTS ]; do
    echo "Attempt $CRED_ATTEMPT of $MAX_CRED_ATTEMPTS..."
    if make dev-creds-apply; then
        echo "✅ Credentials propagated successfully!"
        break
    fi
    
    if [ $CRED_ATTEMPT -eq $MAX_CRED_ATTEMPTS ]; then
        echo "❌ Failed to propagate credentials after $MAX_CRED_ATTEMPTS attempts"
        echo "Skipping this step..."
        break
    fi
    
    echo "⏳ Waiting 15 seconds before retry..."
    sleep 15
    CRED_ATTEMPT=$((CRED_ATTEMPT + 1))
done

echo '⬇️ Installing sample service templates...'

echo "1️⃣ ingress-nginx..."
helm install ingress-nginx oci://ghcr.io/k0rdent/catalog/charts/ingress-nginx-service-template \
  --version 4.11.3 -n kcm-system

echo "2️⃣ dex..."
helm install dex oci://ghcr.io/k0rdent/catalog/charts/dex-service-template \
--version 0.19.1 -n kcm-system

echo "3️⃣ kyverno..."
helm install kyverno oci://ghcr.io/k0rdent/catalog/charts/kyverno-service-template \
  --version 3.2.6 -n kcm-system

echo "4️⃣ Installing prometheus..."
helm install prometheus oci://ghcr.io/k0rdent/catalog/charts/prometheus-service-template \
    --version 27.5.1 -n kcm-system

echo "✅ Cluster installation complete!"
echo "You can check the cluster status with:"
echo "./bin/clusterctl-v1.9.4 -n kcm-system describe cluster aws-$(whoami) --show-conditions all" 