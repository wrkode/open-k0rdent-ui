#!/bin/sh

DIR="${1:-dex/ssl}"
mkdir -p ${DIR}
DIR=$(realpath ${DIR})

cat << EOF > ${DIR}/req.cnf
[req]
req_extensions = v3_req
distinguished_name = req_distinguished_name

[req_distinguished_name]

[ v3_req ]
basicConstraints = CA:FALSE
keyUsage = nonRepudiation, digitalSignature, keyEncipherment
subjectAltName = @alt_names

[alt_names]
DNS.1 = dex.example.com
EOF

openssl genrsa -out ${DIR}/ca-key.pem 2048
openssl req -x509 -new -nodes -key ${DIR}/ca-key.pem -days 10 -out ${DIR}/ca.pem -subj "/CN=kube-ca"

openssl genrsa -out ${DIR}/key.pem 2048
openssl req -new -key ${DIR}/key.pem -out ${DIR}/csr.pem -subj "/CN=kube-ca" -config ${DIR}/req.cnf
openssl x509 -req -in ${DIR}/csr.pem -CA ${DIR}/ca.pem -CAkey ${DIR}/ca-key.pem -CAcreateserial -out ${DIR}/cert.pem -days 10 -extensions v3_req -extfile ${DIR}/req.cnf

echo "✅ Certificates have been generated to the ${DIR}"

YAMLFILE="${2:-dex/k8s-auth.yaml}"
YAMLFILE=$(realpath ${YAMLFILE})

CERT_B64=$(cat ${DIR}/cert.pem | base64 | tr -d '\n')
KEY_B64=$(cat ${DIR}/key.pem | base64 | tr -d '\n')

echo "Patching ${YAMLFILE} with the generated certs..."

awk -v cert="$CERT_B64" -v key="$KEY_B64" '
  BEGIN {
    in_secret = 0
    secret_name = "dex-tls"
  }
  /kind: Secret/ {
    in_secret = 1
  }
  /name: dex-tls/ {
    if (in_secret == 1) {
      in_secret = 2
    }
  }
  in_secret == 2 {
    if ($1 == "tls.crt:") {
      $0 = "  tls.crt: " cert
    }
    if ($1 == "tls.key:") {
      $0 = "  tls.key: " key
    }
  }
  { print $0 }
' ${YAMLFILE} > "${YAMLFILE}.bak"

if [ $? -eq 0 ]; then
  mv "${YAMLFILE}.bak" ${YAMLFILE}
  echo "✅ Secret updated successfully"
else
  rm -f "${YAMLFILE}.bak"
  echo "❌ Error updating the secret"
fi

echo "Creating dex namespace..."
kubectl create namespace dex

echo "Creating ConfigMap with CA from ${DIR}/ca.pem..."
if ! kubectl get cm -n dex example-root-ca.crt > /dev/null 2>&1; then
  kubectl create cm -n dex example-root-ca.crt --from-file=ca.crt=${DIR}/ca.pem
fi