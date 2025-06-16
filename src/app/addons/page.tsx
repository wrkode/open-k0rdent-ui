import { AddonsTable } from '@/components/addons/AddonsTable';

export interface Addon {
  title: string;
  type: string;
  link: string;
  logo: string;
  tags: string[];
  support_type: string;
  description: string;
  appDir: string;
  version?: string;
}

// Helper to fetch version for an addon
async function fetchAddonVersion(addon: Addon): Promise<string | undefined> {
  try {
    const response = await fetch(
      `https://raw.githubusercontent.com/k0rdent/catalog/main/apps/${addon.appDir}/charts/st-charts.yaml`
    );
    if (response.ok) {
      const text = await response.text();
      const patterns = [
        /version:\s*([0-9.]+)/,
        /version:\s*['"]?([0-9.]+)['"]?/,
        /chartVersion:\s*([0-9.]+)/,
        /chartVersion:\s*['"]?([0-9.]+)['"]?/,
        /--version\s*(?:=)?\s*([0-9.]+)/,
        /appVersion:\s*['"]?([0-9.]+)['"]?/
      ];
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) return match[1];
      }
    }
    // Fallback: try documentation
    const docResponse = await fetch(
      `https://catalog.k0rdent.io/latest${addon.link.replace(/^\./, '')}`
    );
    if (docResponse.ok) {
      const docText = await docResponse.text();
      const docVersionMatch = docText.match(/--version\s*(?:=)?\s*([0-9.]+)/);
      if (docVersionMatch) return docVersionMatch[1];
    }
  } catch {
    // ignore
  }
  return undefined;
}

export default async function AddonsPage() {
  // Fetch the addon catalog data on the server
  const response = await fetch(
    'https://catalog.k0rdent.io/latest/fetched_metadata.json',
    { cache: 'no-store' }
  );
  if (!response.ok) {
    throw new Error('Failed to fetch addons from catalog');
  }
  const data = await response.json();
  // Filter out infrastructure items and only keep addons
  const addons = data.filter((item: Addon) => !item.type);

  // Fetch versions in parallel
  const addonsWithVersions = await Promise.all(
    addons.map(async (addon: Addon) => ({
      ...addon,
      version: await fetchAddonVersion(addon)
    }))
  );

  // Extract and sort unique tags and support types
  const tagsSet = new Set<string>();
  const supportTypesSet = new Set<string>();
  addonsWithVersions.forEach((addon: Addon) => {
    addon.tags.forEach((tag) => tagsSet.add(tag));
    supportTypesSet.add(addon.support_type);
  });
  const availableTags = Array.from(tagsSet).sort();
  const availableSupportTypes = Array.from(supportTypesSet).sort();

  // Sort addons by title
  const sortedAddons = [...addonsWithVersions].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  return (
    <AddonsTable
      initialAddons={sortedAddons}
      availableTags={availableTags}
      availableSupportTypes={availableSupportTypes}
    />
  );
}
