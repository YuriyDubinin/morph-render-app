import { useLocation, useNavigate } from "react-router";

/** Goes back in history, or to the parent section when the page was opened by a direct link. */
export function useBack(fallback: string) {
  const location = useLocation();
  const navigate = useNavigate();

  return () => {
    if (location.key === "default") {
      void navigate(fallback, { replace: true, viewTransition: true });
    } else {
      void navigate(-1);
    }
  };
}
