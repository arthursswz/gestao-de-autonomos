import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from '../models/database.js';

const issuer = 'gestao-de-autonomos-api';
const audience = 'admin-api';

function signingKey() {
  const secret = process.env.AUTH_JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw Object.assign(new Error('Configure AUTH_JWT_SECRET com pelo menos 32 bytes.'), { status: 503 });
  }
  return new TextEncoder().encode(secret);
}

export async function loginAdmin(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || password.length > 72) {
    throw Object.assign(new Error('E-mail ou senha inválidos.'), { status: 401 });
  }
  const credential = await prisma.adminCredential.findUnique({ where: { email } });
  if (!credential || !(await bcrypt.compare(password, credential.passwordHash))) {
    throw Object.assign(new Error('E-mail ou senha inválidos.'), { status: 401 });
  }
  const token = await new SignJWT({ professionalId: credential.professionalId })
    .setProtectedHeader({ alg: 'HS256' }).setIssuer(issuer).setAudience(audience)
    .setSubject(credential.id).setIssuedAt().setExpirationTime('8h').sign(signingKey());
  res.json({ data: { token, tokenType: 'Bearer', expiresIn: 28800 } });
}

export async function authenticateAdmin(req, _res, next) {
  try {
    const token = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) throw new Error('missing token');
    const { payload } = await jwtVerify(token, signingKey(), { issuer, audience, algorithms: ['HS256'] });
    if (typeof payload.sub !== 'string' || typeof payload.professionalId !== 'string') throw new Error('invalid token');
    const credential = await prisma.adminCredential.findUnique({ where: { id: payload.sub }, select: { id: true, professionalId: true } });
    if (!credential || credential.professionalId !== payload.professionalId) throw new Error('revoked token');
    req.auth = { credentialId: credential.id, professionalId: credential.professionalId };
    next();
  } catch (error) {
    if (error.status === 503) return next(error);
    next(Object.assign(new Error('Autenticação necessária.'), { status: 401 }));
  }
}
