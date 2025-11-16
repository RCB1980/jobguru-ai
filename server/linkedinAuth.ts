import passport from "passport";
import { Strategy as LinkedInStrategy } from "passport-linkedin-oauth2";
import type { Express } from "express";
import { storage } from "./storage";

export async function setupLinkedInAuth(app: Express) {
  const linkedinClientId = process.env.LINKEDIN_CLIENT_ID;
  const linkedinClientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  
  if (!linkedinClientId || !linkedinClientSecret) {
    console.warn('[LinkedIn Auth] LINKEDIN_CLIENT_ID or LINKEDIN_CLIENT_SECRET not set. LinkedIn authentication disabled.');
    return;
  }

  const isDevelopment = process.env.NODE_ENV !== 'production';
  const baseUrl = isDevelopment 
    ? 'http://localhost:5000' 
    : `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;

  console.log('[LinkedIn Auth] Setting up LinkedIn OAuth with callback:', `${baseUrl}/api/auth/linkedin/callback`);

  passport.use(new LinkedInStrategy({
    clientID: linkedinClientId,
    clientSecret: linkedinClientSecret,
    callbackURL: `${baseUrl}/api/auth/linkedin/callback`,
    scope: ['openid', 'profile', 'email']
  },
  async (accessToken: string, refreshToken: string, profile: any, done: any) => {
    try {
      console.log('[LinkedIn Auth] User authenticated:', profile.id);
      
      const userId = `linkedin_${profile.id}`;
      const email = profile.emails?.[0]?.value || `linkedin_${profile.id}@placeholder.com`;
      const firstName = profile.name?.givenName || profile.displayName?.split(' ')[0] || 'User';
      const lastName = profile.name?.familyName || profile.displayName?.split(' ').slice(1).join(' ') || '';
      const profileImageUrl = profile.photos?.[0]?.value;

      await storage.upsertUser({
        id: userId,
        email,
        firstName,
        lastName,
        profileImageUrl,
      });

      const user = {
        claims: {
          sub: userId,
          email,
          first_name: firstName,
          last_name: lastName,
          profile_image_url: profileImageUrl,
        },
        access_token: accessToken,
      };

      return done(null, user);
    } catch (error) {
      console.error('[LinkedIn Auth] Error during authentication:', error);
      return done(error, null);
    }
  }));

  app.get('/api/auth/linkedin', 
    passport.authenticate('linkedin', { 
      state: 'RANDOM_STATE_STRING'
    })
  );

  app.get('/api/auth/linkedin/callback',
    passport.authenticate('linkedin', {
      failureRedirect: '/api/login'
    }),
    (req, res) => {
      res.redirect('/');
    }
  );
}
