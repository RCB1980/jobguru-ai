import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

// Extended user type with premium access info
type AuthUser = User & {
  isWhitelisted?: boolean;
  hasPremiumAccess?: boolean;
};

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<AuthUser>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    isWhitelisted: user?.isWhitelisted ?? false,
    hasPremiumAccess: user?.hasPremiumAccess ?? false,
  };
}
