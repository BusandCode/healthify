import { NextResponse } from 'next/server'
import { safeNext } from '@/lib/user'
import { createClient } from '@/utils/supabase/server'

/** Where the links in our emails, and Google, bring people back to. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL(safeNext(searchParams.get('next')), origin))
  }
  return NextResponse.redirect(new URL('/auth/auth-code-error', origin))
}
