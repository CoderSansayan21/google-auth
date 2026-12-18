import Link from "next/link";
import { Box, Button, Container, Stack, Typography } from "@mui/material";

export default function Home() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        background:
          "linear-gradient(135deg, #0f172a 0%, #172554 52%, #1d4ed8 100%)",
        color: "common.white",
      }}
    >
      <Container maxWidth="md">
        <Stack spacing={3} sx={{ alignItems: { xs: "center", md: "flex-start" } }}>
          <Typography
            variant="overline"
            sx={{
              color: "primary.light",
              fontWeight: 700,
              letterSpacing: "0.28em",
            }}
          >
            Google OAuth
          </Typography>
          <Typography
            component="h1"
            variant="h1"
            sx={{
              maxWidth: 680,
              fontSize: { xs: "2.6rem", sm: "4.5rem" },
              lineHeight: 1.05,
              textAlign: { xs: "center", md: "left" },
            }}
          >
            A simple, secure sign-in flow.
          </Typography>
          <Typography
            variant="h6"
            sx={{
              maxWidth: 560,
              color: "rgba(255,255,255,0.72)",
              fontWeight: 400,
              lineHeight: 1.6,
              textAlign: { xs: "center", md: "left" },
            }}
          >
            Sign in with Google to access your authenticated dashboard.
          </Typography>
          <Link href="/login" style={{ textDecoration: "none" }}>
            <Button variant="contained" size="large" sx={{ mt: 2, px: 3.5, py: 1.4 }}>
              Go to sign in
            </Button>
          </Link>
        </Stack>
      </Container>
    </Box>
  );
}
