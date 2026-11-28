import { useState, useEffect, RefObject } from "react";

export function useHover<T extends HTMLElement = HTMLDivElement>() {
  const [isHover, setIsHover] = useState(false);
  const ref: RefObject<T> = (node) => {
    if (node) {
      const handler = () => setIsHover(!isHover);
      node.addEventListener("mouseenter", handler);
      node.addEventListener("mouseleave", handler);
      return () => {
        node.removeEventListener("mouseenter", handler);
        node.removeEventListener("mouseleave", handler);
      };
    }
  };
  return [isHover, ref];
};