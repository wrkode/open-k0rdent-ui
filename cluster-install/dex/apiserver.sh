#!/bin/sh

set -e

CLUSTER_NAME="${1:-kcm-dev}"
SSL_DIR="${2:-dex/ssl}"
CONTAINER_TOOL="${3:-docker}"
SSL_DIR=$(readlink -f "${SSL_DIR}")

NODE_CONTAINER="${CLUSTER_NAME}-control-plane"

echo "Copying CA from ${SSL_DIR} manifest to '${NODE_CONTAINER}'..."
${CONTAINER_TOOL} cp "${SSL_DIR}/ca.pem" "${NODE_CONTAINER}:/etc/kubernetes/pki/dex-ca.crt"

MANIFEST_PATH="/etc/kubernetes/manifests/kube-apiserver.yaml"
TMP_ORIG="/tmp/kube-apiserver-orig.yaml"
TMP_PATCHED="/tmp/kube-apiserver-patched.yaml"

echo "Copying manifest from ${NODE_CONTAINER}..."
docker cp "${NODE_CONTAINER}:${MANIFEST_PATH}" "$TMP_ORIG"

awk '
  BEGIN {
    patching = 0;
    inserted = 0;
  }
  {
    # Insert before --tls-cert-file
    if ($0 ~ /--tls-cert-file=/ && inserted == 0) {
      print "    - --oidc-issuer-url=https://dex.example.com:32000";
      print "    - --oidc-client-id=example-app";
      print "    - --oidc-ca-file=/etc/kubernetes/pki/dex-ca.crt";
      print "    - --oidc-username-claim=email";
      print "    - --oidc-groups-claim=groups";
      inserted = 1;
    }
    print;
  }
' "$TMP_ORIG" > "$TMP_PATCHED"

echo "Copying patched manifest back to ${NODE_CONTAINER}..."
docker cp "$TMP_PATCHED" "${NODE_CONTAINER}:${MANIFEST_PATH}"

echo "✅ Manifest patched and deployed. kube-apiserver will auto-restart."