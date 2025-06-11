# Environment Setup

> [!IMPORTANT] Before using the cluster management commands, you need to set up your environment variables:

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Edit the `.env` file and ensure the following variables are set correctly:
   - `KCM_DIRECTORY`: Path to your kcm repository clone
   - `AWS_CREDENTIAL_SITE`: URL for AWS credentials
   - `AWS_ORG`: Your AWS organization name

These variables are required for the automated cluster management commands to work properly.

# Cluster Management Commands

The cluster can be managed using the following make commands:

- `make up`: Sets up AWS credentials by running an automated browser session to fetch credentials and save them to your `.env` file.
- `make start`: Creates the cluster and sets up authentication. This command:
  - Creates a new cluster using Kind
  - Installs necessary components
  - Sets up authentication for local development
- `make down`: Stops and destroys the cluster, cleaning up all resources.

These commands provide a simplified way to manage your development cluster. For more detailed control, you can follow the manual installation steps below.

# Manual Cluster Installation

## Prerequisites and Environment Setup

> This section assumes you have already installed kubectl. If you don't have it installed, please install it first.

1. Install Kind.
2. Get AWS credentials. You should have the following environment variables set:

   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY
   - AWS_SESSION_TOKEN

3. Clone the kcm repository: [link](https://github.com/k0rdent/kcm)

## Install the cluster

4. In the kcm directory, run the following command:

```bash
    make dev-apply
```

5. Verify the cluster is running by running the following command:

```bash
    kubectl -n kcm-system get pod . You should have ~19 pods running
```

If you don't have ~9 pods running, please wait a few minutes and try again.

6. Propagate the credentials:

```bash
    make dev-creds-apply
```

7. Set the AWS region:

```bash
    export AWS_REGION=<choose a region with minimal ec2 instances running in it>
```

8.  Now apply the credentials to the cluster:

```bash
    make CLUSTER_NAME_SUFFIX=$(whoami) dev-mcluster-apply
```

9.  run `make cli-install`

10. you should now have a tool called clusterctl that you can run like this:

```bash
    ./bin/clusterctl-v1.9.4 -n kcm-system describe cluster aws-$(whoami) --show-conditions all
```

If you see the cluster is ready, you're all set!

# Set up auth client

> [!NOTE]  
> By default the `make start` command will install a service accoutn for auth. If you wish to use dex for auth instead, then run you must run `make start auth=dex`

## Using a service account

The default way for authentication with the k0rdent-ui is the use a service account token which contains cluster admin privileges. This provides developers with the means to skip authentication and authorization matters entirely when building features meant to be accessible to all users in the k0rdent-ui.

## Using Dex

1. run the `make start` command as usual
2. When complete the the console will give you login details and address to access the Dex login page.
3. Open the address in your browser. Currently: `http://127.0.0.1:32555`. NOTE: Sometimes this takes a bit of time after the script is done to be available. If it doesn't work immediately, just wait a 30 seconds or so and try again.
4. Type "groups" into the "Extra Scopes" field.
5. Click "Login".
6. The next page is https, and the page may pop-up to ask you to accept the risks. Go ahead and do that.
7. Enter the email and password of the user you would like to use. There are two users pre-configured:
   - lead@example.com:password | This is an admin role with full access
   - engineer@example.com:password | This is constrained role with limited access
8. Click "Grant Access" on the next screen.
9. You will then be presented with an Access Token. Copy this token.
10. Set this token to `SERVICE_ACCOUNT_BEARER_TOKEN` in your personal `.env.local` file.
11. You are now ready to run `npm run dev`. And you should have access according to your user.
