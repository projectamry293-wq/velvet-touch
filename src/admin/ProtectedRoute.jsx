
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("unauthorized");
        return;
      }

      try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (
          adminSnapshot.exists() &&
          adminSnapshot.data().role === "admin"
        ) {
          setStatus("authorized");
        } else {
          setStatus("unauthorized");
        }
      } catch (error) {
        console.error("Admin verification failed:", error);
        setStatus("error");
      }
    });

    return unsubscribe;
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5EF]">
        <p className="text-[#064E3B] font-semibold">
          Verifying admin access...
        </p>
      </div>
    );
  }

  if (status === "unauthorized") {
    return <Navigate to="/admin" replace />;
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5EF]">
        <p className="text-red-700">
          Unable to verify admin access. Please try again.
        </p>
      </div>
    );
  }

  return children;
}
