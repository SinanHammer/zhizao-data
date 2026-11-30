import { createUser, getUserByName } from '../../../db';
import { hashPassword } from '../../../lib/auth';

export async function POST(request) {
  const { name, password } = await request.json();
  if (typeof name !== 'string' || typeof password !== 'string' || !name || !password) {
    return Response.json({ error: '姓名和密码不能为空' }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: '密码至少需要 8 个字符' }, { status: 400 });
  }

  const existing = await getUserByName(name);
  if (existing) {
    return Response.json({ error: '该用户名已被注册' }, { status: 409 });
  }
  try {
    await createUser(name, await hashPassword(password));
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: '注册失败' }, { status: 500 });
  }
} 