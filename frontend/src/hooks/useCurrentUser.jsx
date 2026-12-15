import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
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
        const { data } = await axios.get(
          `${apiBaseUrl}/api/auth/current-user`,
          { withCredentials: true },
        );
        if (active) dispatch(setUserData(data.user));
      } catch (requestError) {
        if (active) {
          dispatch(clearUserData());
          if (requestError.response?.status !== 401) {
            setError(
              requestError.response?.data?.message || requestError.message,
            );
          }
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
