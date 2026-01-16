import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { rateLimit } from '@/lib/ratelimit';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_dont_use_in_prod';
const key = new TextEncoder().encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'ip';
  
  // Rate Limiting (20 requests per minute per IP)
  if (!rateLimit(ip, 100, 60 * 1000)) {
     return new NextResponse('Too Many Requests', { status: 429 });
  }

  const { pathname } = request.nextUrl;

  // 1. Prepare Request Headers (Clone existing)
  const requestHeaders = new Headers(request.headers);

  // 2. Define Public Paths
  const publicPaths = [
    '/login', 
    '/register', 
    '/api/auth/login', 
    '/api/auth/register', 
    '/api/auth/logout', 
    '/api/auth/refresh',
    '/api/auth/forgot-password',
    '/api/auth/reset-password'
  ];

  const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));
  const isHome = pathname === '/';
  const isStatic = pathname.startsWith('/_next') || pathname.startsWith('/static') || pathname.startsWith('/public') || pathname === '/favicon.ico';
  const isPublicApi = pathname.startsWith('/api/news') && request.method === 'GET';

  // 3. Check Authentication
  // If it's NOT public, we need to verify token
  if (!isPublicPath && !isHome && !isStatic && !isPublicApi) {
      const accessToken = request.cookies.get('accessToken')?.value;

      if (!accessToken) {
        if (request.nextUrl.pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/login', request.url));
      }

      try {
        const { payload } = await jwtVerify(accessToken, key);
        
        // Add User Info to Request Headers
        if (payload.userId) {
            requestHeaders.set('x-user-id', payload.userId as string);
        }
        if (payload.role) {
            requestHeaders.set('x-user-role', payload.role as string);
        }

      } catch {
        if (request.nextUrl.pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'Unauthorized: Token verification failed' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/login', request.url));
      }
  }

  // 4. Create Response with Modified Request Headers
  // This is the CRITICAL step: pass the headers to the downstream request
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // 5. Add CORS Headers to the Response (for the client)
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-User-Id, X-User-Role');

  // Handle OPTIONS preflight
  if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 200, headers: response.headers });
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};