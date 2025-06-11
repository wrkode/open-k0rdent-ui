# Setup AWS credentials
setup-aws-credentials:
	@echo "🔐 Setting up AWS credentials..."
	@pip install -r automation/requirements.txt
	@playwright install chromium
	@python automation/aws_credentials.py

# Start the cluster and set up the environment
create-cluster:
	@echo "Starting cluster installation..."
	@if [ ! -x ./start-cluster.sh ]; then \
		echo "Making start-cluster executable..."; \
		chmod +x ./start-cluster.sh; \
	fi
	@./start-cluster.sh

# Install a secret to allow local development access to the cluster
setup-service-account-auth:
	@echo "Installing kcm-controller-manager secret..."
	@if [ ! -x ./setup-secret.sh ]; then \
		echo "Making setup-secret executable..."; \
		chmod +x ./setup-secret.sh; \
	fi
	@./setup-secret.sh

setup-dex-auth:
	@echo "Setting up Dex authentication..."
	@if [ ! -x ./setup-dex.sh ]; then \
		echo "Making setup-dex executable..."; \
		chmod +x ./setup-dex.sh; \
	fi
	@./setup-dex.sh

# Start the cluster with AWS credentials setup
up: setup-aws-credentials


start: create-cluster
	@if [ "$(auth)" = "dex" ]; then \
		echo "Using dex authentication"; \
		$(MAKE) setup-dex-auth; \
	else \
		echo "Using Service Account authentication (default)"; \
		$(MAKE) setup-service-account-auth; \
	fi

down:
	@echo "Stopping cluster installation..."
	@if [ ! -x ./stop-cluster.sh ]; then \
		echo "Making stop-cluster executable..."; \
		chmod +x ./stop-cluster.sh; \
	fi
	@./stop-cluster.sh