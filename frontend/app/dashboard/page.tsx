"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth-context";
import { logoutFromApi } from "../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, refreshSession, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    let isActive = true;

    async function loadProfile() {
      try {
        await refreshSession();
        if (isActive) {
          setError(null);
        }
      } catch (caughtError) {
        if (isActive) {
          setError(caughtError instanceof Error ? caughtError.message : "Could not load profile");
          logout();
          router.replace("/login");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isActive = false;
    };
  }, [authLoading, logout, refreshSession, router]);

  async function handleLogout() {
    try {
      await logoutFromApi();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not log out");
      return;
    }

    logout();
    router.replace("/login");
  }

  if (authLoading || isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "secondary.main" }}>
        <Stack spacing={2} sx={{ alignItems: "center" }}>
          <CircularProgress sx={{ color: "primary.light" }} />
          <Typography color="common.white">Loading your session...</Typography>
        </Stack>
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "secondary.main" }}>
        <Typography color="common.white">Redirecting to sign in...</Typography>
      </Box>
    );
  }

  const initials = user.name ? user.name.charAt(0).toUpperCase() : "G";

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: "space-between", minHeight: { xs: 68, sm: 76 } }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 38, height: 38, fontWeight: 700 }}>G</Avatar>
              <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
                Google OAuth
              </Typography>
            </Stack>
            <Button variant="outlined" color="secondary" onClick={handleLogout}>
              Log out
            </Button>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 4, sm: 7 } }}>
        <Stack spacing={1} sx={{ mb: { xs: 4, sm: 5 } }}>
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontWeight: 700, letterSpacing: "0.2em" }}
          >
            Dashboard
          </Typography>
          <Typography component="h1" variant="h3">
            Your account
          </Typography>
          <Typography color="text.secondary">
            Welcome back. Here is the profile connected to your Google account.
          </Typography>
        </Stack>

        <Card sx={{ maxWidth: 760 }}>
          <CardContent sx={{ p: { xs: 3, sm: 5 }, "&:last-child": { pb: { xs: 3, sm: 5 } } }}>
            {error ? (
              <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => router.replace("/login")}>Sign in</Button>}>
                {error}
              </Alert>
            ) : (
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                sx={{ alignItems: { xs: "flex-start", sm: "center" } }}
              >
                <Avatar src={user.picture || undefined} alt={`${user.name}'s profile`} sx={{ width: 96, height: 96, bgcolor: "primary.light", fontSize: "2rem", color: "primary.dark" }}>
                  {initials}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" component="h2">
                    {user.name || "Google user"}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {user.email}
                  </Typography>
                  <Divider sx={{ my: 2.5 }} />
                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 600 }}>
                    You are signed in.
                  </Typography>
                </Box>
              </Stack>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
