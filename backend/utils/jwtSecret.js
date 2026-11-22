// One place for the JWT secret, so signing (authController) and verifying (authMiddleware)
// always use the SAME value.
//
// In production JWT_SECRET is required. The old fallback is kept for local development only,
// because anyone who knows a public fallback secret can create a valid login token.
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not set on the server');
  }
  return 'fallback_secret';
};
