# open-k0rdent-ui

[![Docker Image](https://img.shields.io/badge/ghcr.io-mirantis--field%2Fopen--k0rdent--ui-blue?logo=docker)](https://github.com/mirantis-field/open-k0rdent-ui/pkgs/container/open-k0rdent-ui)

A web-based user interface for managing Kubernetes clusters using k0rdent. This UI runs as a containerized workload in your k0rdent management cluster and provides an intuitive interface for managing your Kubernetes infrastructure.

![open-k0rdent-ui](https://github.com/mirantis-field/open-k0rdent-ui/blob/main/assets/images/screenshot.png)

## Features

- **Dashboard**: Overview of your k0rdent resources and clusters
- **Cluster Management**: Create, adopt, view, and manage Kubernetes clusters
- **Cluster Map**: Interactive world map showing global cluster locations with real-time status indicators
- **Service Management**: Deploy and manage services across your clusters
- **Template Management**: Create and manage cluster & service templates
- **Credential Management**: View credentials
- **Terminal Access**: Built-in terminal for executing kubectl commands
- **Authentication**: Basic authentication to protect access to the UI

## Experimental Features

⚠️ **Note**: The following features are currently experimental and under active development:

- **User Management**: User management functionality is currently experimental and operates on mock data only. This feature is not yet connected to real Kubernetes user management systems.
- **Addon Catalog**: The addon catalog feature is experimental. While functional, it may undergo significant changes in future releases.

These experimental features are included to demonstrate planned functionality and gather feedback. They should not be relied upon for production use cases.

## Architecture

The UI is built with:
- Next.js for the frontend and API routes
- React for UI components
- Kubernetes API for cluster management
- xterm.js for terminal emulation

## Prerequisites

- A running k0rdent management cluster
- `kubectl` configured to access your management cluster
- Node.js 18+ (for local development)

## Quick Start

1. Deploy the UI to your k0rdent management cluster:

```bash
# Deploy via kustomize
kubectl apply -k deploy/
```

2. Access the UI through the exposed service:
```bash
kubectl port-forward svc/open-k0rdent-ui 3000:3000 -n k0rdent-ui
```

3. Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

4. Log in using the default credentials (unless you've configured custom credentials):
   - Username: `admin`
   - Password: `password`

## Development

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/mirantis-field/open-k0rdent-ui.git
cd open-k0rdent-ui
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Access the UI at [http://localhost:3000](http://localhost:3000)

### Building the Docker Image

```bash
docker build -t ghcr.io/mirantis-field/open-k0rdent-ui:latest .
```

## Deployment

The UI is designed to run as a containerized workload in your k0rdent management cluster. The deployment manifests are located in the `deploy/` directory.

### Configuration

The UI can be configured using environment variables:

- `KUBERNETES_SERVICE_HOST`: Kubernetes API server host (default: kubernetes.default.svc)
- `KUBERNETES_SERVICE_PORT`: Kubernetes API server port (default: 443)
- `NODE_ENV`: Environment (development/production)
- `AUTH_USERNAME`: Custom username for UI authentication (default: admin)
- `AUTH_PASSWORD`: Custom password for UI authentication (default: password)

### Authentication

The UI includes a basic authentication system to prevent unauthorized access:

- **Default Credentials**: 
  - Username: `admin`
  - Password: `password`

- **Custom Credentials**:
  You can set custom credentials using environment variables:
  ```yaml
  env:
    - name: AUTH_USERNAME
      value: "your_custom_username"
    - name: AUTH_PASSWORD
      value: "your_custom_password"
  ```

- **Authentication Flow**:
  1. Users are redirected to the login page if not authenticated
  2. Credentials are verified against configured values
  3. After successful login, a token is stored in browser cookies
  4. Protected routes check for this token before granting access

- **Security Considerations**:
  - The basic implementation uses Base64 encoding for simplicity
  - For production environments, consider enhancing security with:
    - Stronger password hashing
    - HTTPS/TLS configuration
    - Session timeouts
    - Integration with external auth providers if needed

### Security

The UI uses both basic authentication and Kubernetes RBAC for security. Make sure to:

1. Configure strong credentials for the UI login
2. Create appropriate ServiceAccount
3. Configure RBAC rules
4. Use HTTPS in production

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- GitHub Issues: [Report a bug](https://github.com/mirantis-field/open-k0rdent-ui/issues)
- Documentation: [k0rdent Documentation](https://github.com/mirantis/k0rdent)
