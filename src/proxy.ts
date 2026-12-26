import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PUBLIC_EXACT_PATHS = ["/"];
const PUBLIC_PREFIX_PATHS = ["/welcome"];

function isPublicPath(pathname: string) {
    return (
        PUBLIC_EXACT_PATHS.includes(pathname) ||
        PUBLIC_PREFIX_PATHS.some((path) => pathname.startsWith(path))
    );
}

export async function proxy(request: NextRequest) {
    let response = NextResponse.next()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll: (cookiesToSet) => {
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) console.error('[middleware]', error.message);
    const pathname = request.nextUrl.pathname;
    const isRealUser = !!user && !user.is_anonymous;

    console.log({ pathname, isRealUser, hasUser: !!user });
    if (isRealUser && isPublicPath(pathname)) {
        const redirectResponse = NextResponse.redirect(new URL("/dashboard", request.url));
        response.cookies.getAll().forEach((cookie) => {
            redirectResponse.cookies.set(cookie);
        });
        return redirectResponse;
    }

    // Everyone else can only access public paths
    if (!isRealUser && !isPublicPath(pathname)) {
        const redirectUrl = new URL("/welcome", request.url);
        redirectUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(redirectUrl);
    }

    return response;
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|api|manifest\\.webmanifest|offline\\.html|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|gpx|txt|csv|json|xml)$).*)",
    ],
};