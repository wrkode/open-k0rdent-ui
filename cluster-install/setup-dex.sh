#!/bin/sh
set -e

echo "#########################################################"
echo "🔑 Installing dex..."
echo "#########################################################"

# #########################################################
# Check required files exist
# #########################################################
echo "🔍 Checking for required files..."
REQUIRED_FILES=("dex/certificates.sh" "dex/patchcoredns.sh" "dex/k8s-auth.yaml" "dex/apiserver.sh")
MISSING_FILES=()

for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        MISSING_FILES+=("$file")
    elif [ ! -r "$file" ]; then
        MISSING_FILES+=("$file (not readable)")
    fi
done

if [ ${#MISSING_FILES[@]} -ne 0 ]; then
    echo "❌ Required files are missing or not readable:"
    printf '%s\n' "${MISSING_FILES[@]}"
    exit 1
fi

echo "✅ All required files present and readable"

# #########################################################
# Generate certificates
# #########################################################
echo "🔑 Step 1/4: Generating certificates..."
sh dex/certificates.sh

echo "🔍 Checking certificates..."
if [ ! -f "dex/ssl/cert.pem" ] || [ ! -f "dex/ssl/key.pem" ] || [ ! -f "dex/ssl/ca.pem" ]; then
    echo "❌ Certificates not found. Please check the dex/ssl directory."
    exit 1
fi
if ! kubectl get cm -n dex example-root-ca.crt; then
    echo "❌ There was an issue creating the example-root-ca.crt configmap. Please try again."
    exit 1
fi
echo "✅ Certificates generated successfully"

# #########################################################
# Patch CoreDNS
# #########################################################
echo "🔑 Step 2/4: Patching CoreDNS..."
sh dex/patchcoredns.sh

echo "🔍 Verifying CoreDNS ConfigMap..."
if ! kubectl get configmap -n kube-system coredns > /dev/null 2>&1; then
    echo "❌ CoreDNS ConfigMap not found"
    exit 1
fi

echo "✅ CoreDNS has been patched successfully"

# #########################################################
# Apply k8s-auth.yaml
# #########################################################
echo "🔑 Applying k8s-auth.yaml..."
kubectl apply -f dex/k8s-auth.yaml

echo "🔍 Verifying k8s-auth resources..."

# Verify namespace exists
if ! kubectl get namespace dex > /dev/null 2>&1; then
    echo "❌ dex namespace not found"
    exit 1
fi
# Verify ConfigMaps were created
if ! kubectl get configmap -n dex ldap-definitions > /dev/null 2>&1; then
    echo "❌ ldap-definitions ConfigMap not found"
    exit 1
fi
if ! kubectl get configmap -n dex dex-config > /dev/null 2>&1; then
    echo "❌ dex-config ConfigMap not found"
    exit 1
fi
# Verify Secret
if ! kubectl get secret -n dex dex-tls > /dev/null 2>&1; then
    echo "❌ dex-tls Secret not found"
    exit 1
fi
# Verify Services
for service in openldap dex example-app; do
    if ! kubectl get service -n dex $service > /dev/null 2>&1; then
        echo "❌ $service Service not found"
        exit 1
    fi
done
# Verify Deployments and wait for them to be ready
for deployment in openldap dex; do
    echo "⏳ Waiting for $deployment deployment to be ready..."
    if ! kubectl rollout status deployment/$deployment -n dex --timeout=300s; then
        echo "❌ $deployment deployment failed to become ready"
        exit 1
    fi
done
# Verify ClusterRoleBinding
if ! kubectl get clusterrolebinding dex-admin > /dev/null 2>&1; then
    echo "❌ dex-admin ClusterRoleBinding not found"
    exit 1
fi
echo "✅ All k8s-auth resources verified successfully"

# #########################################################
# Patch API Server
# #########################################################
echo "🔑 Step 3/4: Patching API Server..."
sh dex/apiserver.sh

echo "➡️ Scaling example-app to 1 replica. Waiting for the kube-apiserver to be ready..."
MAX_SCALE_ATTEMPTS=6
SCALE_ATTEMPT=1
while [ $SCALE_ATTEMPT -le $MAX_SCALE_ATTEMPTS ]; do
    echo "Attempt $SCALE_ATTEMPT of $MAX_SCALE_ATTEMPTS..."
    
    # Check if kube-apiserver is ready
    if ! kubectl get pods -n kube-system -l component=kube-apiserver -o jsonpath='{.items[*].status.containerStatuses[*].ready}' | grep -q "true"; then
        echo "⏳ Waiting for kube-apiserver to be ready..."
        sleep 30
        SCALE_ATTEMPT=$((SCALE_ATTEMPT + 1))
        continue
    fi
    
    # Now that apiserver is ready, attempt to scale the deployment
    if kubectl -n dex scale deploy/example-app --replicas=1; then
        break
    fi
    
    if [ $SCALE_ATTEMPT -eq $MAX_SCALE_ATTEMPTS ]; then
        echo "❌ Failed to scale example-app to 1 replica after $MAX_SCALE_ATTEMPTS attempts"
        exit 1
    fi
    
    echo "⏳ Waiting 30 seconds before retry..."
    sleep 30
    SCALE_ATTEMPT=$((SCALE_ATTEMPT + 1))
done
echo "✅ example-app scaled to 1 replica successfully!"

# #########################################################
# Add dex.example.com to /etc/hosts
# #########################################################
echo "🔑 Step 4/4: Adding dex.example.com to /etc/hosts..."
if ! grep -q "127.0.0.1 dex.example.com" /etc/hosts; then
    echo "➡️ Adding dex.example.com to /etc/hosts..."
    echo "127.0.0.1 dex.example.com" | sudo tee -a /etc/hosts > /dev/null
    echo "✅ dex.example.com added to /etc/hosts"
else 
    echo "✅ dex.example.com already added to /etc/hosts"
fi

# #########################################################
# Wait for all dex pods to be ready
# #########################################################
echo "🔑 Waiting for all dex pods to be ready..."
MAX_POD_WAIT_ATTEMPTS=6  # 3 minutes total with 30s intervals
POD_WAIT_ATTEMPT=1
while [ $POD_WAIT_ATTEMPT -le $MAX_POD_WAIT_ATTEMPTS ]; do
    echo "Attempt $POD_WAIT_ATTEMPT of $MAX_POD_WAIT_ATTEMPTS..."
    
    if [ "$(kubectl -n dex get pods --no-headers | grep -c "Running" | tr -d '[:space:]')" = "$(kubectl -n dex get pods --no-headers | wc -l | tr -d '[:space:]')" ]; then
        break
    fi
    
    if [ $POD_WAIT_ATTEMPT -eq $MAX_POD_WAIT_ATTEMPTS ]; then
        echo "❌ example-app pods failed to become ready after $MAX_POD_WAIT_ATTEMPTS attempts"
        exit 1
    fi
    
    echo "⏳ Waiting 30 seconds before retry..."
    sleep 30
    POD_WAIT_ATTEMPT=$((POD_WAIT_ATTEMPT + 1))
done
sleep 60 # Waiting an additional minute as sometimes the dex login page is still not available immediately
echo "✅ All pods in dex namespace are running and ready!"

# #########################################################
# Print login credentials
# #########################################################
echo "✅ Dex authentication setup complete"
echo "A login page should now be available at: 'http://127.0.0.1:32555'"
echo "You may use the following credentials: lead@example.com:password or engineer@example.com:password"
echo "Please follow the steps in the README to login. Once logged in copy the access_token in the browser and paste into your .env.local file"

echo "🔑 Opening dex login page in browser..."
if command -v xdg-open > /dev/null; then
    xdg-open "http://127.0.0.1:32555" 2>/dev/null
elif command -v open > /dev/null; then
    open "http://127.0.0.1:32555" 2>/dev/null
else
    echo "⚠️ Attempted to open dex login page in browser but failed."
fi
