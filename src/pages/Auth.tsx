import { useEffect, useRef, useState } from 'react';
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { signupSchema } from '@/lib/validations';
import zebraLinkLogo from '@/assets/zebralink-logo.png';
import { supabase } from '@/integrations/supabase/client';

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isSignUp, setIsSignUp] = useState(
    searchParams.get('mode') === 'signup',
  );

  const [email, setEmail] = useState(
    searchParams.get('email') || '',
  );

  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const cooldownRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const isNewSignUpRef = useRef(false);

  const { signIn, signUp, user } = useAuth();

  // ----------------------------------------------------------
  // AUTH REDIRECT
  //
  // Normal sign-in:
  // /dashboard
  //
  // Normal new signup:
  // /dashboard?tab=profile
  //
  // Enterprise invitation:
  // returns to /enterprise/invite/:token
  // ----------------------------------------------------------

  useEffect(() => {
    if (!user) return;

    const requestedRedirect =
      searchParams.get('redirect');

    const safeRedirect =
      requestedRedirect &&
      requestedRedirect.startsWith('/') &&
      !requestedRedirect.startsWith('//')
        ? requestedRedirect
        : null;

    const redirect =
      safeRedirect ||
      (isNewSignUpRef.current
        ? '/dashboard?tab=profile'
        : '/dashboard');

    navigate(redirect);
  }, [user, navigate, searchParams]);

  // ----------------------------------------------------------
  // PREFILL INVITED EMAIL
  // ----------------------------------------------------------

  useEffect(() => {
    const invitedEmail =
      searchParams.get('email');

    if (invitedEmail && !email) {
      setEmail(invitedEmail);
    }
  }, [searchParams, email]);

  // ----------------------------------------------------------
  // RESPOND TO SIGNUP MODE IN URL
  // ----------------------------------------------------------

  useEffect(() => {
    if (searchParams.get('mode') === 'signup') {
      setIsSignUp(true);
    }
  }, [searchParams]);

  // ----------------------------------------------------------
  // CLEAN UP COOLDOWN TIMER
  // ----------------------------------------------------------

  useEffect(() => {
    return () => {
      if (cooldownRef.current) {
        clearInterval(cooldownRef.current);
      }
    };
  }, []);

  const startCooldown = (secs: number) => {
    setCooldown(secs);

    if (cooldownRef.current) {
      clearInterval(cooldownRef.current);
    }

    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) {
            clearInterval(cooldownRef.current);
          }

          return 0;
        }

        return prev - 1;
      });
    }, 1000);
  };

  // ----------------------------------------------------------
  // SIGN IN / SIGN UP
  // ----------------------------------------------------------

  const handleSubmit = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    if (cooldown > 0 || isLoading) return;

    setIsLoading(true);

    try {
      if (isSignUp) {
        const cleanedUsername = username
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '');

        const validation =
          signupSchema.safeParse({
            username: cleanedUsername,
            email,
            password,
          });

        if (!validation.success) {
          toast({
            title: 'Check your details',
            description:
              validation.error.errors[0].message,
            variant: 'destructive',
          });

          return;
        }

        const { error } = await signUp(
          email,
          password,
          cleanedUsername,
        );

        if (!error) {
          isNewSignUpRef.current = true;

          toast({
            title: 'Welcome to ZebraLink!',
            description:
              'Your account has been created successfully.',
          });

          return;
        }

        const msg = error.message || '';

        const waitMatch =
          msg.match(/after (\d+) second/i);

        if (msg === 'EMAIL_TAKEN') {
          toast({
            title: 'Email already registered',
            description:
              'An account with this email already exists. Try signing in instead.',
            variant: 'destructive',
          });

          return;
        }

        if (
          msg
            .toLowerCase()
            .includes('username is already taken')
        ) {
          toast({
            title: 'Username taken',
            description:
              'That username is already in use. Please choose a different one.',
            variant: 'destructive',
          });

          return;
        }

        if (waitMatch) {
          const secs = parseInt(
            waitMatch[1],
            10,
          );

          startCooldown(secs);

          toast({
            title: 'Please wait',
            description: `You can try again in ${secs} seconds.`,
            variant: 'destructive',
          });

          return;
        }

        if (
          msg
            .toLowerCase()
            .includes('rate limit')
        ) {
          startCooldown(30);

          toast({
            title: 'Too many attempts',
            description:
              'Please wait 30 seconds before trying again.',
            variant: 'destructive',
          });

          return;
        }

        toast({
          title: 'Sign up failed',
          description: msg,
          variant: 'destructive',
        });
      } else {
        const { error } = await signIn(
          email,
          password,
        );

        if (error) {
          toast({
            title: 'Sign in failed',
            description: error.message,
            variant: 'destructive',
          });
        }
      }
    } catch {
      toast({
        title: 'Error',
        description:
          'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isDisabled =
    isLoading || cooldown > 0;

  // ----------------------------------------------------------
  // FORGOT PASSWORD
  // ----------------------------------------------------------

  const handleForgotPassword =
    async () => {
      if (!email) {
        toast({
          title: 'Enter your email',
          description:
            'Type your email address above first, then tap Forgot password.',
          variant: 'destructive',
        });

        return;
      }

      setIsLoading(true);

      try {
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            email,
            {
              redirectTo: `${window.location.origin}/dashboard`,
            },
          );

        if (error) {
          toast({
            title:
              'Could not send reset email',
            description: error.message,
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Reset email sent!',
            description: `Check ${email} for a password reset link.`,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

  // ----------------------------------------------------------
  // SWITCH BETWEEN SIGN IN / SIGN UP
  // ----------------------------------------------------------

  const toggleAuthMode = () => {
    setIsSignUp((current) => !current);
    setCooldown(0);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/">
            <img
              src={zebraLinkLogo}
              alt="ZebraLink"
              className="w-24 h-24 mx-auto mb-4 cursor-pointer hover:opacity-80 transition-opacity"
            />
          </Link>

          <h1 className="text-3xl font-bold text-foreground">
            ZebraLink{' '}
            <span className="text-gradient-gold">
              Card
            </span>
          </h1>

          <p className="text-muted-foreground mt-2">
            Your premium digital business card
          </p>
        </div>

        <div className="bg-card rounded-2xl p-8 border border-border animate-slide-up">
          <h2 className="text-xl font-semibold text-foreground mb-6 text-center">
            {isSignUp
              ? 'Create your account'
              : 'Welcome back'}
          </h2>

          {searchParams.get('redirect')?.startsWith(
            '/enterprise/invite/',
          ) && (
            <div className="mb-5 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
              <p className="text-sm font-medium text-foreground">
                Enterprise invitation
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                {isSignUp
                  ? 'Create your ZebraLink account to continue to your organisation invitation.'
                  : 'Sign in to continue to your organisation invitation.'}
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {isSignUp && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Username
                </label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />

                  <Input
                    type="text"
                    placeholder="olusola"
                    value={username}
                    onChange={(e) =>
                      setUsername(
                        e.target.value,
                      )
                    }
                    className="pl-10"
                    required
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Your public URL:
                  {' '}
                  zebralink.card/
                  {username
                    ?.toLowerCase()
                    .replace(
                      /[^a-z0-9_-]/g,
                      '',
                    ) || 'username'}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Email
              </label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />

                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />

                <Input
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value,
                    )
                  }
                  className="pl-10 pr-10"
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword,
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {!isSignUp && (
              <div className="text-right -mt-2">
                <button
                  type="button"
                  onClick={
                    handleForgotPassword
                  }
                  className="text-sm text-primary hover:underline transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              disabled={isDisabled}
            >
              {isLoading
                ? 'Please wait...'
                : cooldown > 0
                  ? `Try again in ${cooldown}s`
                  : isSignUp
                    ? 'Create Account'
                    : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleAuthMode}
              className="text-primary hover:underline text-sm font-medium transition-colors"
            >
              {isSignUp
                ? 'Already have an account? Sign in'
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}