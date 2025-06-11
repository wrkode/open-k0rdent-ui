import { clsx, type ClassValue } from 'clsx';
import yaml from 'js-yaml';
import { twMerge } from 'tailwind-merge';

/**
 * Combines multiple class names using clsx and then applies TailwindCSS class merging.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Converts a JavaScript object to a YAML string
 */
export function objectToYaml(obj: any): string {
  try {
    return yaml.dump(obj, {
      indent: 2,
      lineWidth: -1, // No line wrapping
      noRefs: true
    });
  } catch (error) {
    console.error('Error converting object to YAML:', error);
    return 'Error: Could not convert object to YAML';
  }
}
