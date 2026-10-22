export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  /** Background video on the login page. A path under public/ or a full URL; override with the env var. */
  loginVideoUrl: process.env.NEXT_PUBLIC_LOGIN_VIDEO_URL ?? "/videos/login_video.mp4",
};
