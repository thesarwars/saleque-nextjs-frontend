import { clearUserProfile } from "@/lib/auth/userProfile";
import { logout } from "@/services/authServices";

export const clearSession = async () => {
  await logout();
  clearUserProfile();

  // Clear local storage and session storage on client side
  if (typeof window !== "undefined") {
    // Clear all localStorage
    localStorage.clear();
    
    // Clear all sessionStorage
    sessionStorage.clear();
    
    // Redirect to login page
    window.location.href = "/login";
  }
};



