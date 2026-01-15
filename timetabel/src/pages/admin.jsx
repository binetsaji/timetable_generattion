import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../helper/firebaseConfig";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import "./css/login.css";

const Login = () => {
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const provider = new GoogleAuthProvider();
  const db = getFirestore();
  const loginCardRef = useRef(null);

  // Animation for login card and button on mount
  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(
      loginCardRef.current,
      { opacity: 0, xPercent: -100 },
      { opacity: 1, xPercent: 0, duration: 1, ease: "power2.out" }
    );
    tl.fromTo(
      ".google-button",
      { scale: 0 },
      { scale: 1, duration: 0.5, ease: "back.out(1.7)" },
      "-=0.2"
    );
  }, []);

  // Animation for error message when error state changes
  useEffect(() => {
    if (error) {
      gsap.fromTo(
        ".error-message",
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.5 }
      );
    }
  }, [error]);

  const handleGoogleLogin = async () => {
    setError(null);

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email) {
        const adminDoc = await getDoc(doc(db, "admins", user.email));

        if (adminDoc.exists()) {
          console.log("Admin signed in:", user);
          navigate("/adminpage");
        } else {
          await signOut(auth);
          setError("Access denied.");
        }
      } else {
        setError("Access denied");
      }
    } catch (error) {
      setError(error.message);
      console.error("Login error:", error.code, error.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card" ref={loginCardRef}>
        <h2 className="login-heading">Admin Login</h2>
        <p className="login-subtitle">
          Please sign in with your Google account to access the admin panel.
        </p>
        <button className="google-button" onClick={handleGoogleLogin}>
          Sign in with Google
        </button>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
};

export default Login;