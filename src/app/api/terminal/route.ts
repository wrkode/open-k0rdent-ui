import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

// List of allowed kubectl commands
const ALLOWED_COMMANDS = [
  'get',
  'describe',
  'version',
  'config',
  'cluster-info',
  'top',
  'api-resources',
  'api-versions',
  'explain',
];

// Validate if a command is allowed
function isAllowedCommand(command: string): boolean {
  // Split the command to extract the main kubectl subcommand
  const parts = command.trim().split(/\s+/);
  
  if (parts.length < 2) {
    return false;
  }
  
  // Extract the main subcommand (e.g., 'get' from 'kubectl get pods')
  const subcommand = parts[1];
  
  return ALLOWED_COMMANDS.includes(subcommand);
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    let { command } = data;
    
    // Validate command format
    if (!command || typeof command !== 'string') {
      return NextResponse.json(
        { error: 'Invalid command format', exitCode: 1 },
        { status: 400 }
      );
    }
    
    // Ensure the command starts with kubectl
    if (!command.trim().startsWith('kubectl')) {
      return NextResponse.json(
        { error: 'Only kubectl commands are allowed', exitCode: 1 },
        { status: 400 }
      );
    }
    
    // Check if the command is in the allowed list
    if (!isAllowedCommand(command)) {
      return NextResponse.json(
        { 
          error: `Command not allowed. Allowed subcommands are: ${ALLOWED_COMMANDS.join(', ')}`,
          exitCode: 1 
        },
        { status: 403 }
      );
    }
    
    // If it's a get command and doesn't specify an output format, use the wide output format
    if (command.includes('get ') && !command.includes('-o ') && !command.includes('--output') && !command.includes('-w') && !command.includes('--wide')) {
      // Add wide output format to ensure proper table formatting
      command = `${command} --output=wide`;
    }
    
    // Execute the command with a timeout
    const { stdout, stderr } = await execPromise(command, { timeout: 15000 });
    
    // Return the command output
    return NextResponse.json({
      stdout,
      stderr,
      exitCode: 0
    });
  } catch (error: any) {
    console.error('Error executing kubectl command:', error);
    
    // Handle different types of errors
    if (error.killed && error.signal === 'SIGTERM') {
      return NextResponse.json(
        { error: 'Command timed out after 15 seconds', exitCode: 124, stderr: 'Command timed out' },
        { status: 504 }
      );
    }
    
    const stderr = error.stderr || '';
    const exitCode = error.code || 1;
    
    return NextResponse.json(
      { 
        stderr: stderr.toString(),
        exitCode,
        stdout: error.stdout ? error.stdout.toString() : ''
      },
      { status: 200 } // Return 200 so we can display the stderr/exitCode to the user in the terminal
    );
  }
} 