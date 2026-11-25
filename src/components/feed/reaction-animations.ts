import type { AnimationItem, LottiePlayer } from "lottie-web";
import { REACTIONS, type ReactionKind } from "@/lib/reactions";

type ActiveReactionAnimation = {
  lottieAnimation: AnimationItem;
  animationContainer: HTMLElement;
  emojiElement: HTMLElement;
};

let lottiePlayerPromise: Promise<LottiePlayer> | undefined;
const animationDataPromises = new Map<ReactionKind, Promise<object>>();
const activeAnimations = new WeakMap<HTMLElement, ActiveReactionAnimation>();

function loadLottiePlayer() {
  lottiePlayerPromise ??= import("lottie-web/build/player/lottie_light")
    .then((lottieModule) => lottieModule.default)
    .catch((error: unknown) => {
      lottiePlayerPromise = undefined;
      throw error;
    });
  return lottiePlayerPromise;
}

function loadAnimationData(kind: ReactionKind) {
  const cachedAnimationData = animationDataPromises.get(kind);
  if (cachedAnimationData) {
    return cachedAnimationData;
  }

  const animationDataPromise = fetch(`/reactions/${kind}.json`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to load the "${kind}" reaction animation: HTTP ${response.status}`);
      }
      return response.json() as Promise<object>;
    })
    .catch((error: unknown) => {
      animationDataPromises.delete(kind);
      throw error;
    });
  animationDataPromises.set(kind, animationDataPromise);
  return animationDataPromise;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function preloadReactionAnimations() {
  if (prefersReducedMotion()) {
    return;
  }

  Promise.all([loadLottiePlayer(), ...REACTIONS.map(({ kind }) => loadAnimationData(kind))]).catch((error: unknown) =>
    console.error("Failed to preload reaction animations", error),
  );
}

export async function playReactionAnimation(reactionButton: HTMLElement, kind: ReactionKind) {
  if (prefersReducedMotion()) {
    return;
  }

  const emojiElement = reactionButton.querySelector<HTMLElement>("[data-reaction-emoji]");
  if (!emojiElement) {
    return;
  }

  let lottiePlayer: LottiePlayer;
  let animationData: object;
  try {
    [lottiePlayer, animationData] = await Promise.all([loadLottiePlayer(), loadAnimationData(kind)]);
  } catch (error) {
    console.error(`Failed to play the "${kind}" reaction animation`, error);
    return;
  }

  stopReactionAnimation(reactionButton);

  const animationContainer = createAnimationContainer(reactionButton, emojiElement);
  const lottieAnimation = lottiePlayer.loadAnimation({
    container: animationContainer,
    renderer: "svg",
    loop: false,
    autoplay: true,
    // lottie-web mutates the data it receives, so every playback gets its own copy.
    animationData: structuredClone(animationData),
  });
  activeAnimations.set(reactionButton, { lottieAnimation, animationContainer, emojiElement });

  // The first and last frames match the static emoji, so swapping them in place is seamless.
  emojiElement.style.visibility = "hidden";
  lottieAnimation.addEventListener("complete", () => {
    if (activeAnimations.get(reactionButton)?.lottieAnimation === lottieAnimation) {
      stopReactionAnimation(reactionButton);
    }
  });
}

// Offsets come from layout, so the button's pressed scale doesn't shrink or shift the animation.
function createAnimationContainer(reactionButton: HTMLElement, emojiElement: HTMLElement) {
  const animationContainer = document.createElement("span");
  animationContainer.setAttribute("aria-hidden", "true");
  Object.assign(animationContainer.style, {
    position: "absolute",
    left: `${emojiElement.offsetLeft}px`,
    top: `${emojiElement.offsetTop}px`,
    width: `${emojiElement.offsetWidth}px`,
    height: `${emojiElement.offsetHeight}px`,
    pointerEvents: "none",
  });
  reactionButton.append(animationContainer);
  return animationContainer;
}

function stopReactionAnimation(reactionButton: HTMLElement) {
  const activeAnimation = activeAnimations.get(reactionButton);
  if (!activeAnimation) {
    return;
  }

  activeAnimation.lottieAnimation.destroy();
  activeAnimation.animationContainer.remove();
  activeAnimation.emojiElement.style.visibility = "";
  activeAnimations.delete(reactionButton);
}
