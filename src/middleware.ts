import { NextRequest, NextResponse } from 'next/server';

// Define public paths that don't require authentication
const publicPaths = ['/login', '/api/auth/login'];

export function middleware(request: NextRequest) {
  // Check if the requested path is in the public paths
  const isPublicPath = publicPaths.some(path => 
    request.nextUrl.pathname === path || 
    request.nextUrl.pathname.startsWith(path + '/')
  );

  // Check for API paths that might have their own auth mechanisms
  const isApiPath = request.nextUrl.pathname.startsWith('/api/') && 
                   !request.nextUrl.pathname.startsWith('/api/auth/');

  // Get the token from cookies
  const token = request.cookies.get('k0rdent-token')?.value;

  // If it's a public path, allow access
  if (isPublicPath) {
    return NextResponse.next();
  }

  // If the request is for an API endpoint that isn't /api/auth,
  // allow it through as these might have their own auth mechanism
  if (isApiPath) {
    return NextResponse.next();
  }

  // If there's no token and the path requires authentication, redirect to login
  if (!token) {
    // Create the URL to redirect to after login
    const url = new URL('/login', request.url);
    url.searchParams.set('from', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // User has a token, so they're authenticated
  return NextResponse.next();
}

// Configure the middleware to run on all paths except static files
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}; 