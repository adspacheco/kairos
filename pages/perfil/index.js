import { useEffect } from "react";
import { useRouter } from "next/router";
import useSWR from "swr";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

export default function PerfilRedirectPage() {
  const router = useRouter();
  const { data: user, isLoading } = useSWR("/api/v1/user", fetchAPI);

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace(`/perfil/${user.username}`);
      } else {
        router.replace("/login");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}
