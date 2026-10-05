import type { BetterAuthOptions } from "better-auth";
import { USER_ROLES } from "./domain";

// Auth settings shared by the app (src/lib/auth.ts) and the Better Auth CLI
// (scripts/auth-cli.config.ts). No database or server-only imports here.

export const authOptions = {
  appName: "Aireflow",
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Turn on once an email provider (e.g. Resend) is connected.
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
  },
  user: {
    additionalFields: {
      role: {
        type: [...USER_ROLES],
        required: false,
        defaultValue: "customer",
        // Only the server decides who is an installer or an admin.
        input: false,
      },
    },
  },
} satisfies BetterAuthOptions;
