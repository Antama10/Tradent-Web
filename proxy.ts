import {
  clerkMiddleware,
} from "@clerk/nextjs/server";

export default clerkMiddleware({
  frontendApiProxy: {
    enabled: true,
  },
});

export const config = {
  matcher: ["/delete-account", "/api/delete-account", "/__clerk/:path*"],
};
