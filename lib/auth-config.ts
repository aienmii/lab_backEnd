function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} must be set before authentication can start.`);
  }
  return value;
}

export function getBetterAuthBaseURL(): string {
  const baseURL = requiredEnvironmentVariable("BETTER_AUTH_URL");
  try {
    const url = new URL(baseURL);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Unsupported protocol");
    }
  } catch {
    throw new Error("BETTER_AUTH_URL must be a valid absolute HTTP or HTTPS URL.");
  }

  return baseURL;
}

export function getBetterAuthTrustedOrigins(): string[] {
  const origins = [getBetterAuthBaseURL()];
  const additionalOrigins = process.env.BETTER_AUTH_TRUSTED_ORIGINS;
  if (additionalOrigins) {
    for (const value of additionalOrigins.split(",")) {
      const origin = value.trim();
      if (!origin) continue;
      try {
        const url = new URL(origin);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          throw new Error("Unsupported protocol");
        }
        if (url.pathname !== "/" || url.search || url.hash) {
          throw new Error("Trusted origin must not contain a path, query or fragment");
        }
        origins.push(url.origin);
      } catch {
        throw new Error(
          "BETTER_AUTH_TRUSTED_ORIGINS must contain exact comma-separated HTTP or HTTPS origins.",
        );
      }
    }
  }
  return [...new Set(origins)];
}

export function getBetterAuthOptions() {
  const requiredVariables = [
    "BETTER_AUTH_SECRET",
    "BETTER_AUTH_URL",
    "GITHUB_CLIENT_ID",
    "GITHUB_CLIENT_SECRET",
  ] as const;
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);
  if (missingVariables.length > 0) {
    throw new Error(
      `Missing authentication environment variables: ${missingVariables.join(", ")}. ` +
        "Add them to .env and restart the Next.js server.",
    );
  }

  const secret = requiredEnvironmentVariable("BETTER_AUTH_SECRET");
  if (secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
  }

  return {
    baseURL: getBetterAuthBaseURL(),
    trustedOrigins: getBetterAuthTrustedOrigins(),
    secret,
    socialProviders: {
      github: {
        clientId: requiredEnvironmentVariable("GITHUB_CLIENT_ID"),
        clientSecret: requiredEnvironmentVariable("GITHUB_CLIENT_SECRET"),
        scope: ["user:email"],
      },
    },
    session: {
      cookieCache: {
        enabled: false,
      },
    },
  };
}
