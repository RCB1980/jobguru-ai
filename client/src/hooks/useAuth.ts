import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { User } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";

export function useAuth() {
  const { toast } = useToast();
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Handle 401 unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      // User is logged out, redirect to login
      toast({
        title: "Sessão Expirada",
        description: "Fazendo login novamente...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
  };
}
