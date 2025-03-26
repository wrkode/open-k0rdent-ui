'use client';

import { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';
import 'xterm/css/xterm.css';

interface TerminalProps {
  defaultCommand?: string;
}

export default function TerminalWrapper({ defaultCommand }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentInput, setCurrentInput] = useState('');

  // Initialize the terminal
  useEffect(() => {
    // Insert additional CSS for proper terminal rendering
    const style = document.createElement('style');
    style.textContent = `
      .xterm-rows span {
        font-variant-ligatures: none !important;
        white-space: pre !important;
      }
      .xterm {
        width: 100% !important;
        height: 100% !important;
      }
      .terminal .xterm-viewport {
        overflow-y: auto;
      }
    `;
    document.head.appendChild(style);
    
    // Import dynamically to prevent SSR issues
    const initTerminal = async () => {
      // Initialize xterm
      const term = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: 'monospace',
        fontWeight: 'normal',
        lineHeight: 1.2,
        allowTransparency: false,
        convertEol: true,
        disableStdin: false,
        theme: {
          background: '#1a1a1a',
          foreground: '#f0f0f0',
          cursor: '#f0f0f0',
          cursorAccent: '#1a1a1a',
          selectionBackground: '#4d4d4d',
          black: '#000000',
          red: '#e06c75',
          green: '#98c379',
          yellow: '#e5c07b',
          blue: '#61afef',
          magenta: '#c678dd',
          cyan: '#56b6c2',
          white: '#dcdfe4',
          brightBlack: '#5c6370',
          brightRed: '#e06c75',
          brightGreen: '#98c379',
          brightYellow: '#e5c07b',
          brightBlue: '#61afef',
          brightMagenta: '#c678dd',
          brightCyan: '#56b6c2',
          brightWhite: '#dcdfe4'
        },
        tabStopWidth: 8
      });
      
      xtermRef.current = term;
      
      // Initialize addons
      const fitAddon = new FitAddon();
      const webLinksAddon = new WebLinksAddon();
      
      term.loadAddon(fitAddon);
      term.loadAddon(webLinksAddon);
      
      fitAddonRef.current = fitAddon;
      
      // Open the terminal and mount it to the DOM
      if (terminalRef.current) {
        term.open(terminalRef.current);
        
        // Fix sizing issues
        setTimeout(() => {
          fitAddon.fit();
        }, 0);
        
        // Add a welcome message
        term.writeln('\x1b[1;34mWelcome to the k0rdent Kubernetes Terminal\x1b[0m');
        term.writeln('\x1b[90mType \x1b[1;33mhelp\x1b[0;90m to see available commands\x1b[0m');
        term.writeln('');
        
        // Show the prompt
        writePrompt(term);
        
        // Set up the input handling
        let currentLine = '';
        let cursorPosition = 0;
        
        term.onKey(({ key, domEvent }) => {
          if (isExecuting) return;
          
          const printable = !domEvent.altKey && !domEvent.ctrlKey && !domEvent.metaKey;
          
          // Handle special keys
          if (domEvent.keyCode === 13) { // Enter
            term.write('\r\n');
            
            if (currentLine.trim()) {
              // Add to history if it's not empty
              setCommandHistory(prev => [...prev, currentLine]);
              setHistoryIndex(-1);
              
              // Execute the command
              executeCommand(currentLine, term);
              currentLine = '';
              cursorPosition = 0;
            } else {
              // Just show a new prompt if the line is empty
              writePrompt(term);
            }
          } else if (domEvent.keyCode === 8) { // Backspace
            if (cursorPosition > 0) {
              // Remove the character before the cursor
              currentLine = currentLine.substring(0, cursorPosition - 1) + currentLine.substring(cursorPosition);
              cursorPosition--;
              
              // Rewrite the whole line to update the display
              term.write('\b \b');
            }
          } else if (domEvent.keyCode === 38) { // Up arrow
            if (commandHistory.length > 0) {
              const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
              setHistoryIndex(newIndex);
              
              if (newIndex === 0 && currentInput === '') {
                setCurrentInput(currentLine);
              }
              
              if (newIndex >= 0 && newIndex < commandHistory.length) {
                const historyCommand = commandHistory[commandHistory.length - 1 - newIndex];
                
                // Clear the current line
                term.write('\r\x1b[K$ ');
                term.write(historyCommand);
                currentLine = historyCommand;
                cursorPosition = historyCommand.length;
              }
            }
          } else if (domEvent.keyCode === 40) { // Down arrow
            let newIndex = historyIndex > 0 ? historyIndex - 1 : -1;
            setHistoryIndex(newIndex);
            
            // Clear the current line
            term.write('\r\x1b[K$ ');
            
            if (newIndex >= 0) {
              const historyCommand = commandHistory[commandHistory.length - 1 - newIndex];
              term.write(historyCommand);
              currentLine = historyCommand;
              cursorPosition = historyCommand.length;
            } else {
              // Return to the original input or empty if at the bottom of history
              const original = newIndex === -1 ? currentInput : '';
              term.write(original);
              currentLine = original;
              cursorPosition = original.length;
            }
          } else if (domEvent.keyCode === 67 && domEvent.ctrlKey) { // Ctrl+C
            term.writeln('^C');
            currentLine = '';
            cursorPosition = 0;
            writePrompt(term);
          } else if (printable) {
            // Add the character at the current cursor position
            currentLine = currentLine.substring(0, cursorPosition) + key + currentLine.substring(cursorPosition);
            cursorPosition++;
            term.write(key);
          }
        });
        
        // Handle window resize
        const handleResize = () => {
          if (fitAddonRef.current) {
            fitAddonRef.current.fit();
          }
        };
        
        window.addEventListener('resize', handleResize);
        
        // If a default command was provided, execute it
        if (defaultCommand) {
          term.writeln(defaultCommand);
          executeCommand(defaultCommand, term);
        }
        
        return () => {
          window.removeEventListener('resize', handleResize);
          term.dispose();
          document.head.removeChild(style);
        };
      }
    };
    
    initTerminal();
  }, [defaultCommand, isExecuting]);
  
  // Write the command prompt
  const writePrompt = (term: Terminal) => {
    term.write('$ ');
  };
  
  // Execute the command
  const executeCommand = async (command: string, term: Terminal) => {
    const cmd = command.trim();
    
    if (!cmd) {
      writePrompt(term);
      return;
    }
    
    // Handle built-in commands
    if (cmd === 'clear') {
      term.clear();
      writePrompt(term);
      return;
    }
    
    if (cmd === 'help') {
      term.writeln('\r\nAvailable commands:');
      term.writeln('  clear              - Clear the terminal');
      term.writeln('  help               - Show this help message');
      term.writeln('  kubectl [command]  - Execute kubectl commands');
      term.writeln('');
      term.writeln('Examples:');
      term.writeln('  kubectl get pods -A');
      term.writeln('  kubectl get deployments -n default');
      term.writeln('  kubectl version');
      term.writeln('  kubectl cluster-info');
      term.writeln('');
      writePrompt(term);
      return;
    }
    
    // Handle kubectl commands
    if (cmd.startsWith('kubectl')) {
      setIsExecuting(true);
      
      try {
        const response = await fetch('/api/terminal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: cmd })
        });
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.stdout) {
          // Write the output directly to the terminal with proper formatting
          const lines = data.stdout.split('\n');
          for (const line of lines) {
            if (line.trim()) {
              term.writeln(line);
            }
          }
        }
        
        if (data.stderr) {
          term.writeln(`\x1b[31m${data.stderr}\x1b[0m`);
        }
        
        if (data.exitCode !== 0 && !data.stderr) {
          term.writeln(`\x1b[31mCommand exited with code ${data.exitCode}\x1b[0m`);
        }
      } catch (error) {
        term.writeln(`\x1b[31mError executing command: ${error instanceof Error ? error.message : String(error)}\x1b[0m`);
      } finally {
        setIsExecuting(false);
        writePrompt(term);
      }
    } else {
      term.writeln(`\x1b[31mCommand not found: ${cmd}\x1b[0m`);
      term.writeln(`Try 'help' to see available commands.`);
      writePrompt(term);
    }
  };

  return (
    <div className="h-[600px] w-full border border-gray-700 rounded-lg overflow-hidden">
      {/* Terminal header */}
      <div className="bg-gray-800 px-4 py-2 text-white font-mono border-b border-gray-700 flex justify-between items-center">
        <span>Kubernetes Terminal</span>
        <button 
          className="bg-gray-700 hover:bg-gray-600 text-white text-xs px-2 py-1 rounded"
          onClick={() => {
            if (xtermRef.current) {
              xtermRef.current.clear();
              writePrompt(xtermRef.current);
            }
          }}
        >
          Clear
        </button>
      </div>
      
      {/* Terminal content */}
      <div
        ref={terminalRef}
        className="h-[calc(100%-40px)] w-full"
        style={{ 
          fontFamily: 'monospace',
          fontVariantLigatures: 'none'
        }}
      />
    </div>
  );
} 