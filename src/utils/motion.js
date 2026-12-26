export const EASE_OUT = [0.22, 1, 0.36, 1];

export const transition = {
  duration: 0.4,
  ease: EASE_OUT,
};

export const slideAnimation = (direction) => {
  return {
    initial: {
      x: direction === "left" ? -12 : direction === "right" ? 12 : 0,
      y: direction === "up" ? 12 : direction === "down" ? -12 : 0,
      opacity: 0,
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition,
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.2, ease: EASE_OUT },
    },
  };
};

export const fadeAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition },
  exit: { opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } },
};

export const headTextAnimation = {
  initial: { y: 8, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition,
};

export const headContentAnimation = {
  initial: { y: 10, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: {
    duration: 0.4,
    delay: 0.06,
    ease: EASE_OUT,
  },
};

export const headContainerAnimation = {
  initial: { y: 8, opacity: 0 },
  animate: { y: 0, opacity: 1, transition },
  exit: { opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } },
};
