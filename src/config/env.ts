export const env = {
  apiUrl: process.env.API_URL ?? "https://back-endapi-production.up.railway.app",
  /** Background video on the login page. A path under public/ or a full URL; override with the env var. */
  loginVideoUrl: process.env.NEXT_PUBLIC_LOGIN_VIDEO_URL ?? "/videos/login_video.mp4",
};
