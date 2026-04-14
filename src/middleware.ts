import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: ["/dashboard/:path*", "/stores/:path*", "/products/:path*", "/stock/:path*", "/customers/:path*", "/sales/:path*"],
};
