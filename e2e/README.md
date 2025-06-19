# Playwright End-to-End Tests

This directory contains comprehensive end-to-end tests for the k0rdent UI application using Playwright. These tests verify the complete user experience from login to cluster and service management.

>  ⚠️ WARNING !! When running these tests locally, these tests are actually relying on and interacting with your local cluster so keep this in mind before running these tests. Do not run these tests if you are worried about your local running cluster being modified.

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v18 or higher)
2. **npm**
3. **A running k0rdent cluster** (see [Cluster Setup](#cluster-setup))

### Running Tests

```bash
1. # Setup: start the proxy service
npm run start-proxy

2. # start the ui (defaults to http://localhost:3000 see: [alternate BASE_URL](#alternate-base-url))
npm run dev
# or
npm run build && npm run start

# Run tests: stop and re-start as needed
npm run test:e2e
```

When your tests are done, you can run the follow to launch the summary to http://localhost:9323/. You can keep this running in another tab if you wish.
```bash
# View summary
npx playwright show-report
```

## 📋 Detailed Setup
<a id="cluster-setup"></a>
### 1. Cluster Setup

k0rdent UI developers use the scripts in the `cluster-install` directory to set up a local development cluster.

```bash
# Navigate to cluster-install directory from the main repo directory
cd cluster-install

# Follow the setup instructions in cluster-install/README.md
# This typically involves:
# - Setting up a local Kubernetes cluster (kind, minikube, etc.)
# - Installing k0rdent components
# - Configuring authentication
```

### 2. Proxy Server

The proxy server (`npm run start-proxy`) is used to:
- **Route API requests** to your local k0rdent cluster
- **Provide consistent endpoints** for testing

```bash
# Start the proxy server
npm run start-proxy

# The proxy typically runs on http://localhost:8001
# and forwards requests to your k0rdent cluster
```
<a id="alternate-base-url"></a>
### 3. Running the tests on something other than http://localhost:3000

In some cases, you may need to override the default BASE_URL or change the port that the tests use to connect to your application. This is useful when:

- Your application is running on a different port than the default `3000`
- You're testing against a remote or staging environment
- Tests are running in CI and the BASE_URL needs to be dynamic

#### Method 1: Environment Variable (Recommended)

Set the `BASE_URL` environment variable before running tests:

```bash
# Override the base URL
BASE_URL=http://localhost:3001 npm run test:e2e

# Or for a different host/port
BASE_URL=http://192.168.1.100:3000 npm run test:e2e

# For staging environment
BASE_URL=https://staging.k0rdent.example.com npm run test:e2e
```

#### Method 2: Using .env File

Create or update your `.env` file in the project root:

```bash
# .env
BASE_URL=http://localhost:3001
```

## 🧪 Test Structure

## 🎯 Running Specific Tests

### Run All Tests
```bash
npm run test:e2e
```

### Run Specific Test File
```bash
# Run only authentication tests
npx playwright test auth.spec.ts

```

### Run Specific Test
```bash
# Run a specific test by name
npx playwright test -g "should display login page"

# Run tests matching a pattern
npx playwright test -g "login"
```

### Run Tests in Different Modes

```bash
# Run tests with browser visible (for debugging)
npx playwright test --headed

# Run tests in specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# Run tests in parallel
npx playwright test --workers=4

# Run tests with trace recording
npx playwright test --trace=on
```

## 🔧 Development Workflow

### Writing New Tests

1. **Create test file** in the `e2e/` directory
2. **Follow naming convention**: `feature.spec.ts`
3. **Use descriptive test names** that explain the behavior
4. **Include setup and teardown** as needed

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('should perform specific action', async ({ page }) => {
    // Test implementation
    await page.goto('/feature-page');
    await expect(page.getByRole('heading')).toBeVisible();
  });
});
```

### Debugging Tests

#### Visual Debugging
```bash
# Run tests with browser visible
npx playwright test --headed

# Run with slow motion for easier observation
npx playwright test --headed --slowmo=1000
```

#### Debug Mode
```bash
# Run tests in debug mode
npx playwright test --debug

# Run specific test in debug mode
npx playwright test --debug -g "test name"
```

#### Trace Viewer
```bash
# Record traces
npx playwright test --trace=on

# Open trace viewer
npx playwright show-trace trace.zip
```

### Test Reports

```bash
# Generate HTML report
npx playwright test --reporter=html

# Open report
npx playwright show-report
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Cluster Not Available

This will often look like a blank page, or tests are having issues finding
elements on the page, early in the tests.

**Solution**: Ensure your k0rdent cluster is running and accessible.

#### 2. Authentication Failures

Wehn you are seeing an issue where test are not getting passed the login screen:

**Solution**:
- Check cluster authentication configuration
- Verify proxy server is is still running
- Ensure test credentials are valid

#### 4. Playwright specific errors

**Solution**:
```bash
# Reinstall browsers
npx playwright install

# Install specific browser
npx playwright install chromium
```


### Debugging Tips

#### 1. Check Application State
```bash
# Verify application is running
curl http://localhost:3000

# Check proxy server
curl http://localhost:8001/health
```

#### 2. Verify Cluster Access
```bash
# Test cluster connectivity
kubectl get nodes

# Check k0rdent components
kubectl get pods -n kcm-system
```

#### 3. Review Test Logs
```bash
# Run tests with verbose output
npx playwright test --reporter=verbose

# Check browser console logs
npx playwright test --headed
```

## 📊 Test Results

### Understanding Test Output

```bash
# Successful test run
✓ 3 tests passed (15s)

# Failed test run
✗ 1 test failed
  • auth.spec.ts:15:1 - should display login page
    Error: expect(received).toBeVisible()
```

### Test Artifacts

Tests generate several artifacts:
- **Screenshots** - Automatic on failure (`test-results/`)
- **Traces** - Detailed execution traces (`test-results/`)
- **Reports** - HTML test reports (`playwright-report/`)

### Continuous Integration

TBD

## 🏗️ Best Practices

### Test Design
- **Keep tests independent** - Each test should be self-contained
- **Use descriptive names** - Test names should explain the behavior
- **Follow AAA pattern** - Arrange, Act, Assert
- **Test user workflows** - Focus on real user scenarios

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Playwright Test API](https://playwright.dev/docs/api/class-test)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging Guide](https://playwright.dev/docs/debug)
