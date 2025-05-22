import { NextRequest, NextResponse } from 'next/server';

// This would typically come from environment variables or a secure store
// For development, using hardcoded values
const VALID_USERNAME = process.env.AUTH_USERNAME || 'admin';
const VALID_PASSWORD = process.env.AUTH_PASSWORD || 'password';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    // Check if credentials match
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      // Create a token (in a real app, use a proper JWT or other secure token mechanism)
      const token = btoa(`${username}:${password}`);
      
      return NextResponse.json(
        { 
          success: true, 
          token,
          message: 'Login successful' 
        },
        { status: 200 }
      );
    }

    // Invalid credentials
    return NextResponse.json(
      { 
        success: false, 
        message: 'Invalid username or password' 
      },
      { status: 401 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'An error occurred during login' 
      },
      { status: 500 }
    );
  }
} 