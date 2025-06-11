'use client';

/**
 * Client-side API wrapper for making requests to the backend
 * Authentication has been temporarily disabled
 */

// Base API fetcher without authentication
export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  return fetch(url, options);
}

// Typed API client for common operations
export const apiClient = {
  /**
   * Fetch all clusters
   */
  async getClusters(namespace?: string): Promise<any> {
    const url = namespace
      ? `/api/clusters?namespace=${encodeURIComponent(namespace)}`
      : '/api/clusters';

    const response = await fetchWithAuth(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch clusters: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Fetch a specific cluster by name
   */
  async getCluster(name: string, namespace?: string): Promise<any> {
    const url = namespace
      ? `/api/clusters/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`
      : `/api/clusters/${encodeURIComponent(name)}`;

    const response = await fetchWithAuth(url);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch cluster ${name}: ${response.statusText}`
      );
    }

    return response.json();
  },

  /**
   * Create a new cluster
   */
  async createCluster(cluster: any, namespace?: string): Promise<any> {
    const response = await fetchWithAuth('/api/clusters', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ resource: cluster, namespace })
    });

    if (!response.ok) {
      throw new Error(`Failed to create cluster: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Update an existing cluster
   */
  async updateCluster(
    name: string,
    cluster: any,
    namespace?: string
  ): Promise<any> {
    const response = await fetchWithAuth(
      `/api/clusters/${encodeURIComponent(name)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resource: cluster, namespace })
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to update cluster ${name}: ${response.statusText}`
      );
    }

    return response.json();
  },

  /**
   * Delete a cluster
   */
  async deleteCluster(name: string, namespace?: string): Promise<any> {
    const url = namespace
      ? `/api/clusters/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`
      : `/api/clusters/${encodeURIComponent(name)}`;

    const response = await fetchWithAuth(url, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(
        `Failed to delete cluster ${name}: ${response.statusText}`
      );
    }

    return response.json();
  },

  /**
   * Fetch all templates
   */
  async getTemplates(namespace?: string): Promise<any> {
    const url = namespace
      ? `/api/clustertemplates?namespace=${encodeURIComponent(namespace)}`
      : '/api/clustertemplates';

    const response = await fetchWithAuth(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch templates: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Fetch a specific template by name
   */
  async getTemplate(name: string, namespace?: string): Promise<any> {
    const url = namespace
      ? `/api/clustertemplates/${encodeURIComponent(name)}?namespace=${encodeURIComponent(namespace)}`
      : `/api/clustertemplates/${encodeURIComponent(name)}`;

    const response = await fetchWithAuth(url);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch template ${name}: ${response.statusText}`
      );
    }

    return response.json();
  },

  /**
   * Check if the user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('k0rdent-token')
        : null;
    return !!token;
  },

  /**
   * Log out the user by removing the token
   */
  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('k0rdent-token');
    }
  }
};
