import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get the token from cookies
    const token = request.cookies.get('k0rdent-token')?.value;

    if (!token) {
      return NextResponse.json(
        { 
          authenticated: false,
          message: 'Not authenticated' 
        },
        { status: 401 }
      );
    }

    // In a real app, you would verify the token (e.g., with JWT verification)
    // For our basic auth, we just check if it exists
    
    return NextResponse.json(
      { 
        authenticated: true,
        message: 'Authenticated' 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { 
        authenticated: false,
        message: 'Error verifying authentication' 
      },
      { status: 500 }
    );
  }
} 