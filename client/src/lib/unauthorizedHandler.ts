import { isUnauthorizedError } from "./authUtils";

export function handle401Error(error: Error, toast: any): boolean {
  if (isUnauthorizedError(error)) {
    toast({
      title: "Sessão Expirada",
      description: "Fazendo login novamente...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
    return true;
  }
  return false;
}
