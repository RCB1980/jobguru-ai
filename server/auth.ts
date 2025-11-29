import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import crypto from "crypto";
import argon2 from "argon2";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { storage } from "./storage";
import { registerUserSchema, loginUserSchema } from "@shared/schema";
import { sendVerificationEmail } from "./mail";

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

  passport.serializeUser((user: any, cb) => cb(null, user));
  passport.deserializeUser((user: any, cb) => cb(null, user));

  // Setup Google OAuth only if credentials are configured
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  
  if (googleClientId && googleClientSecret) {
    // Determine callback URL based on environment
    const getCallbackURL = () => {
      if (process.env.REPL_SLUG && process.env.REPL_OWNER) {
        return `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co/api/auth/google/callback`;
      }
      return process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';
    };

    passport.use(new GoogleStrategy({
      clientID: googleClientId,
      clientSecret: googleClientSecret,
      callbackURL: getCallbackURL(),
      scope: ['profile', 'email'],
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const googleId = profile.id;
        
        if (!email) {
          return done(new Error('No email found in Google profile'), undefined);
        }

        // Check if user exists by Google ID or email
        let user = await storage.getUserByProviderId('google', googleId);
        
        if (!user) {
          // Check if email is already registered with another method
          user = await storage.getUserByEmail(email);
          
          if (user) {
            // Update existing user to link Google account
            await storage.updateUserProvider(user.id, 'google', googleId);
          } else {
            // Create new user
            const userId = crypto.randomUUID();
            await storage.createUser({
              id: userId,
              email,
              firstName: profile.name?.givenName || null,
              lastName: profile.name?.familyName || null,
              profileImageUrl: profile.photos?.[0]?.value || null,
              isVerified: true, // Google accounts are already verified
              provider: 'google',
              providerId: googleId,
            });
            user = await storage.getUser(userId);
          }
        }

        if (!user) {
          return done(new Error('Failed to create or find user'), undefined);
        }

        return done(null, { id: user.id, email: user.email });
      } catch (error) {
        console.error('[Auth] Google OAuth error:', error);
        return done(error as Error, undefined);
      }
    }));

    // Google OAuth routes
    app.get("/api/auth/google", passport.authenticate("google", {
      scope: ["profile", "email"],
    }));

    app.get("/api/auth/google/callback", 
      passport.authenticate("google", { failureRedirect: "/auth?error=google_failed" }),
      (req, res) => {
        const user = req.user as any;
        if (user && user.id) {
          (req.session as any).userId = user.id;
          req.session.save((err) => {
            if (err) {
              console.error('[Auth] Session save error:', err);
            }
            res.redirect('/');
          });
        } else {
          res.redirect('/auth?error=google_failed');
        }
      }
    );
  }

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

  // Endpoint to check if Google OAuth is available
  app.get("/api/auth/providers", (req, res) => {
    res.json({
      google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      email: true,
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
