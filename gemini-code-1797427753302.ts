import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  // Sign-up လမ်းကြောင်းများကို ပိတ်ထားမည်
  if (pathname.startsWith('/signup') || pathname.startsWith('/register')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Login မဝင်ထားသူများ /login နှင့် /api/auth မှလွဲ၍ မည်သည့်စာမျက်နှာမှ ဝင်ခွင့်မရှိ (Public Novel ဖတ်ခွင့်ပါ ပိတ်ထားသည်)
  if (!user && !pathname.startsWith('/login') && !pathname.startsWith('/api/auth')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('id', user.id)
      .single();

    // Account Status သည် active မဟုတ်ပါက Login သို့ ပြန်ပို့မည်
    if (profile && profile.status !== 'active' && !pathname.startsWith('/login')) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL('/login?error=account_disabled', request.url));
    }

    // Login ဝင်ပြီးသားဖြစ်ပါက /login သို့ ထပ်ဝင်လျှင် Dashboard သို့ ပို့မည်
    if (pathname.startsWith('/login')) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Admin URL ကို Admin Role ရှိသူသာ ဝင်ခွင့်ပြုမည်
    if (pathname.startsWith('/admin') && profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};