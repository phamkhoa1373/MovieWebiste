import { trackActorClick, trackDirectorClick } from "../api/userInteractionApi";

const safeTrack = async (
  fn: () => Promise<unknown>,
  label: string
): Promise<void> => {
  try {
    await fn();
  } catch (error: unknown) {
    console.warn(`Tracking failed: ${label}`, error);
  }
};

export const useTrackPersonInteraction = () => {
  return {
    clickActor: async (actorId: number): Promise<void> => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      await safeTrack(() => trackActorClick(actorId), "actor_click");
    },

    clickDirector: async (directorId: number): Promise<void> => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      await safeTrack(() => trackDirectorClick(directorId), "director_click");
    },
  };
};
