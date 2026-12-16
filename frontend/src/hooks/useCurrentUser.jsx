import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { clearUserData, setUserData } from "../redux/slices/userSlice";

export default function useCurrentUser() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCurrentUser() {
      try {
        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
        const response = await fetch(
          `${apiBaseUrl}/api/auth/current-user`,
          { credentials: "include" },
        );
        const result = await response.json();

        if (response.status === 401) {
          if (active) dispatch(clearUserData());
          return;
        }

        if (!response.ok) {
          throw new Error(result.message || "Unable to get the current user.");
        }

        if (active) dispatch(setUserData(result.user));
      } catch (requestError) {
        if (active) {
          dispatch(clearUserData());
          setError(requestError.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCurrentUser();
    return () => {
      active = false;
    };
  }, [dispatch]);

  return { loading, error };
}
