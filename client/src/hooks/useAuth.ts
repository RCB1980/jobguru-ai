import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { User } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Handle 401 unauthorized errors - silently redirect without toast
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      // User is logged out, redirect to login immediately
      window.location.href = "/api/login";
    }
  }, [error]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
  };
}
