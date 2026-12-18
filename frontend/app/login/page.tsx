"use client";

import { useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { Alert, Avatar, Box, Card, CardContent, CircularProgress, Stack, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth-context";
import { authenticateWithGoogle } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasGoogleClientId = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

  async function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setError("Google did not return an ID token. Please try again.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const result = await authenticateWithGoogle(response.credential);
      login(result.user);
      router.push("/dashboard");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Sign-in failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: { xs: 2, sm: 3 },
        py: { xs: 4, sm: 8 },
        background:
          "radial-gradient(circle at top left, rgba(37, 99, 235, 0.25), transparent 38%), #0f172a",
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 460 }}>
        <CardContent sx={{ p: { xs: 3, sm: 5 }, "&:last-child": { pb: { xs: 3, sm: 5 } } }}>
          <Stack spacing={3} sx={{ alignItems: "center", textAlign: "center" }}>
            <Avatar
              sx={{
                width: 58,
                height: 58,
                bgcolor: "primary.main",
                fontSize: "1.5rem",
                fontWeight: 700,
              }}
            >
              G
            </Avatar>
            <Box>
              <Typography
                variant="overline"
                color="primary.main"
                sx={{ fontWeight: 700, letterSpacing: "0.2em" }}
              >
                Welcome back
              </Typography>
              <Typography component="h1" variant="h4" sx={{ mt: 1 }}>
                Sign in to continue
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.6 }}>
                Use your Google account to access the dashboard.
              </Typography>
            </Box>

            {!hasGoogleClientId ? (
              <Alert severity="warning" sx={{ width: "100%", textAlign: "left" }}>
                Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local before signing in.
              </Alert>
            ) : (
              <Box sx={{ minHeight: 40, display: "flex", justifyContent: "center", alignItems: "center" }}>
                {isLoading ? (
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <CircularProgress size={20} />
                    <Typography color="text.secondary">Signing you in...</Typography>
                  </Stack>
                ) : (
                  <GoogleLogin
                    onSuccess={handleSuccess}
                    onError={() => setError("Google sign-in was cancelled or failed.")}
                  />
                )}
              </Box>
            )}

            {error && <Alert severity="error" sx={{ width: "100%", textAlign: "left" }}>{error}</Alert>}

            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              Your profile is held in memory while the secure HTTP-only session cookie restores your session after a refresh.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
