import { NextResponse } from 'next/server';
import { getUserByName } from '../../../db';
import { generateToken, verifyPassword } from '../../../lib/auth';

export async function POST(request) {
  const { username, password } = await request.json();
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return NextResponse.json({ error: '用户名和密码不能为空' }, { status: 400 });
  }
  const user = await getUserByName(username);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json({ error: '用户名或密码错误' }, { status: 401 });
  }

  const token = generateToken({ id: user.id, username: user.name });
  const response = NextResponse.json({ success: true });
  response.cookies.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/'
  });

  return response;
} 