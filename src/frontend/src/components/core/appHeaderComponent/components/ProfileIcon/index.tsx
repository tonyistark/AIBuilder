import { useContext } from "react";
import { AuthContext } from "@/contexts/authContext";
import { BASE_URL_API } from "@/customization/config-constants";

export function ProfileIcon() {
  const { userData } = useContext(AuthContext);

  // If user has a custom profile image, use it
  if (userData?.profile_image && userData.profile_image !== "Space/046-rocket.svg") {
    const profileImageUrl = `${BASE_URL_API}files/profile_pictures/${userData.profile_image}`;
    return (
      <img
        src={profileImageUrl}
        className="h-6 w-6 shrink-0 focus-visible:outline-0"
        alt="Profile"
      />
    );
  }

  // Default: Use a building/construction worker icon
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6 shrink-0 focus-visible:outline-0"
    >
      {/* Hard hat / construction worker icon */}
      <path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z" />
      <path d="M10 10V5a2 2 0 1 1 4 0v5" />
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    </svg>
  );
}
