import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import crypto from "crypto";
import argon2 from "argon2";
import passport from "passport";
import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import memoize from "memoizee";
import { storage } from "./storage";
import { registerUserSchema, loginUserSchema } from "@shared/schema";
import { sendVerificationEmail } from "./mail";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

function updateOAuthUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertOAuthUser(claims: any) {
  const userId = String(claims["sub"]);
  const email = claims["email"] || `${userId}@replit.user`;
  
  await storage.upsertUser({
    id: userId,
    email: email,
    firstName: claims["first_name"] || null,
    lastName: claims["last_name"] || null,
    profileImageUrl: claims["profile_image_url"] || null,
    isVerified: true,
    provider: 'replit',
    providerId: userId,
  });
  
  return userId;
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  const isSecure = process.env.NODE_ENV === 'production' || !!process.env.REPL_SLUG;
  
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      maxAge: sessionTtl,
      domain: undefined,
    },
  });
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Setup OAuth with Replit (supports Google, GitHub, Apple, etc.)
  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user: any = {};
    updateOAuthUserSession(user, tokens);
    const userId = await upsertOAuthUser(tokens.claims());
    user.id = userId;
    verified(null, user);
  };

  const registeredStrategies = new Set<string>();

  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify,
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  // OAuth login route (supports Google via Replit)
  app.get("/api/login", (req, res, next) => {
    const domain = req.hostname;
    console.log('[Auth] OAuth login attempt from domain:', domain);
    ensureStrategy(domain);
    passport.authenticate(`replitauth:${domain}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  // OAuth callback route
  app.get("/api/callback", (req, res, next) => {
    const domain = req.hostname;
    console.log('[Auth] OAuth callback received from domain:', domain);
    ensureStrategy(domain);
    passport.authenticate(`replitauth:${domain}`, {
      failureRedirect: "/auth?error=oauth_failed",
    })(req, res, (err: any) => {
      if (err) {
        console.error('[Auth] OAuth error:', err);
        return res.redirect('/auth?error=oauth_failed');
      }
      // Set session userId for OAuth users
      const user = req.user as any;
      if (user && user.id) {
        (req.session as any).userId = user.id;
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[Auth] Session save error:', saveErr);
          }
          res.redirect('/');
        });
      } else {
        res.redirect('/');
      }
    });
  });

  // OAuth logout route
  app.get("/api/oauth/logout", async (req, res) => {
    const config = await getOidcConfig();
    req.logout(() => {
      req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect(
          client.buildEndSessionUrl(config, {
            client_id: process.env.REPL_ID!,
            post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
          }).href
        );
      });
    });
  });

  // Email/password registration
  app.post("/api/auth/register", async (req, res) => {
    try {
      const result = registerUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Dados inválidos" 
        });
      }

      const { email, password, firstName, lastName } = result.data;
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Este email já está cadastrado" });
      }

      const passwordHash = await argon2.hash(password);
      const verificationToken = generateToken();
      const hashedToken = hashToken(verificationToken);
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const userId = crypto.randomUUID();
      await storage.createUser({
        id: userId,
        email,
        passwordHash,
        firstName,
        lastName: lastName || null,
        isVerified: false,
        verificationToken: hashedToken,
        verificationExpires,
        provider: 'email',
      });

      const language = req.headers['accept-language']?.startsWith('pt') ? 'pt' : 'en';
      try {
        await sendVerificationEmail(email, firstName, verificationToken, language);
      } catch (mailError) {
        console.error('[Auth] Failed to send verification email:', mailError);
      }

      res.status(201).json({ 
        message: "Cadastro realizado! Verifique seu email para ativar sua conta.",
        success: true
      });
    } catch (error) {
      console.error('[Auth] Registration error:', error);
      res.status(500).json({ message: "Erro ao criar conta. Tente novamente." });
    }
  });

  app.get("/api/auth/verify", async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        return res.redirect('/?error=invalid_token');
      }

      const hashedToken = hashToken(token);
      const user = await storage.getUserByVerificationToken(hashedToken);
      
      if (!user) {
        return res.redirect('/?error=invalid_token');
      }

      if (user.verificationExpires && new Date() > user.verificationExpires) {
        return res.redirect('/?error=token_expired');
      }

      await storage.verifyUser(user.id);

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          console.error('[Auth] Session save error:', err);
        }
        res.redirect('/?verified=true');
      });
    } catch (error) {
      console.error('[Auth] Verification error:', error);
      res.redirect('/?error=verification_failed');
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const result = loginUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Dados inválidos" 
        });
      }

      const { email, password } = result.data;
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Email ou senha incorretos" });
      }

      const validPassword = await argon2.verify(user.passwordHash, password);
      if (!validPassword) {
        return res.status(401).json({ message: "Email ou senha incorretos" });
      }

      if (!user.isVerified) {
        return res.status(403).json({ 
          message: "Por favor, verifique seu email antes de fazer login",
          needsVerification: true
        });
      }

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          console.error('[Auth] Session save error:', err);
          return res.status(500).json({ message: "Erro ao fazer login" });
        }
        res.json({ 
          success: true,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImageUrl: user.profileImageUrl,
          }
        });
      });
    } catch (error) {
      console.error('[Auth] Login error:', error);
      res.status(500).json({ message: "Erro ao fazer login. Tente novamente." });
    }
  });

  app.post("/api/auth/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email é obrigatório" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(200).json({ message: "Se o email existir, você receberá um link de verificação." });
      }

      if (user.isVerified) {
        return res.status(400).json({ message: "Este email já foi verificado" });
      }

      const verificationToken = generateToken();
      const hashedToken = hashToken(verificationToken);
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await storage.updateVerificationToken(user.id, hashedToken, verificationExpires);

      const language = req.headers['accept-language']?.startsWith('pt') ? 'pt' : 'en';
      await sendVerificationEmail(email, user.firstName || 'Usuário', verificationToken, language);

      res.json({ message: "Email de verificação reenviado!" });
    } catch (error) {
      console.error('[Auth] Resend verification error:', error);
      res.status(500).json({ message: "Erro ao reenviar email. Tente novamente." });
    }
  });

  app.get("/api/auth/user", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
      });
    } catch (error) {
      console.error('[Auth] Get user error:', error);
      res.status(500).json({ message: "Erro ao buscar usuário" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('[Auth] Logout error:', err);
        return res.status(500).json({ message: "Erro ao fazer logout" });
      }
      res.clearCookie('connect.sid');
      res.json({ success: true });
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const userId = (req.session as any)?.userId;
  
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await storage.getUser(userId);
  if (!user || !user.isVerified) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).user = user;
  next();
};
