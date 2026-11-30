import crypto from 'crypto';

// A stream ticket proves "this Clerk-authenticated user asked to open a message stream".
// EventSource cannot send an Authorization header, so the client trades its Clerk token for a
// short-lived signed ticket (POST /api/message/stream-ticket) and puts that in the stream URL.
// shortcut: HMAC keyed with CLERK_SECRET_KEY and a 60 s life; move to a dedicated secret if you want to rotate them separately.
const TTL_MS = 60_000;

const key = () => {
    if (!process.env.CLERK_SECRET_KEY) throw new Error('CLERK_SECRET_KEY is required to sign stream tickets');
    return process.env.CLERK_SECRET_KEY;
};
const sign = (body) => crypto.createHmac('sha256', key()).update(body).digest('base64url');

export const signTicket = (userId) => {
    const body = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + TTL_MS })).toString('base64url');
    return `${body}.${sign(body)}`;
};

// Returns the user id, or null for a missing, forged, malformed or expired ticket.
export const verifyTicket = (ticket) => {
    try {
        const [body, sig] = String(ticket || '').split('.');
        if (!body || !sig) return null;
        const expected = Buffer.from(sign(body));
        const given = Buffer.from(sig);
        if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
        const { sub, exp } = JSON.parse(Buffer.from(body, 'base64url').toString());
        return typeof sub === 'string' && exp > Date.now() ? sub : null;
    } catch {
        return null;
    }
};
