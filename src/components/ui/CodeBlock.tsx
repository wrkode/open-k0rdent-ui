import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CodeBlockProps {
  content: string;
  language?: 'yaml' | 'json' | 'text';
  className?: string;
  showLineNumbers?: boolean;
}

export default function CodeBlock({
  content,
  language = 'yaml',
  className = '',
  showLineNumbers = true
}: CodeBlockProps) {
  // Split the content into lines for line numbering
  const lines = content.split('\n');

  // Highlight a YAML line properly using React elements
  const highlightYaml = (line: string): React.ReactNode => {
    // Check for different kinds of YAML constructs

    // Empty line
    if (line.trim() === '') {
      return line;
    }

    // Comments
    if (line.trim().startsWith('#')) {
      return (
        <>
          {line.substring(0, line.indexOf('#'))}
          <span className="text-gray-500 dark:text-gray-400">
            {line.substring(line.indexOf('#'))}
          </span>
        </>
      );
    }

    // Handle arrays (lines starting with - )
    if (/^\s*-\s/.test(line)) {
      const dashIndex = line.indexOf('-');
      const colonIndex = line.indexOf(':', dashIndex);

      if (colonIndex > -1) {
        // It's a key-value pair in an array
        const beforeDash = line.substring(0, dashIndex);
        const dash = '-';
        const afterDash = line.substring(dashIndex + 1, colonIndex).trim();
        const colon = ':';
        const value = line.substring(colonIndex + 1);

        return (
          <>
            {beforeDash}
            <span className="text-red-600 dark:text-red-400">{dash}</span>{' '}
            <span className="text-blue-600 dark:text-blue-400">
              {afterDash}
            </span>
            {colon}
            {value && (
              <span className="text-green-600 dark:text-green-400">
                {value}
              </span>
            )}
          </>
        );
      } else {
        // It's just an array item
        const beforeDash = line.substring(0, dashIndex);
        const dash = '-';
        const afterDash = line.substring(dashIndex + 1);

        return (
          <>
            {beforeDash}
            <span className="text-red-600 dark:text-red-400">{dash}</span>
            {afterDash && (
              <span className="text-green-600 dark:text-green-400">
                {afterDash}
              </span>
            )}
          </>
        );
      }
    }

    // Handle normal key-value pairs
    const colonIndex = line.indexOf(':');
    if (colonIndex > -1) {
      const beforeColon = line.substring(0, colonIndex).trimEnd();
      const indentation = beforeColon.match(/^\s*/)?.[0] || '';
      const key = beforeColon.substring(indentation.length);
      const colon = ':';
      const afterColon = line.substring(colonIndex + 1);

      return (
        <>
          {indentation}
          <span className="text-blue-600 dark:text-blue-400">{key}</span>
          {colon}
          {afterColon && (
            <span className="text-green-600 dark:text-green-400">
              {afterColon}
            </span>
          )}
        </>
      );
    }

    // If it's not a recognized pattern, return the line as is
    return line;
  };

  return (
    <div
      className={twMerge(
        'bg-gray-50 dark:bg-gray-900 rounded-md overflow-auto',
        className
      )}
    >
      <pre className="text-sm">
        <code className="block p-4">
          {lines.map((line, index) => (
            <div key={index} className="whitespace-pre font-mono">
              {showLineNumbers && (
                <span className="inline-block w-10 text-gray-400 dark:text-gray-600 select-none text-right mr-4">
                  {index + 1}
                </span>
              )}
              {language === 'yaml' ? highlightYaml(line) : line}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
