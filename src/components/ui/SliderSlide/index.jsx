// @/components/ui/SliderSlide/index.jsx

"use client";

// Children：Reactが用意している、children を扱うための機能をまとめたオブジェクトです。
// コンポーネントでJSXを囲っていったらスライドを実装させるための工夫。
import { Children, useState, useEffect, useRef } from "react";
import styles from "./SliderSlide.module.scss";

export default function SliderSlide({
  children,
  interval = 4000,
  duration = 800,
  className = ""
}) {
  const slides = Children.toArray(children);
  const slideCount = slides.length;

  const [currentIndex, setCurrentIndex] = useState(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const stageRef = useRef(null);
  const previousIndexRef = useRef(0);

  // 写真の切り替え
  useEffect(() => {
    // 再レンダーされても値を保持できる入れ物として使っている。
    const previousIndex = previousIndexRef.current;

    if (previousIndex === currentIndex) return;

    const elements = stageRef.current.children;
    const outgoing = elements[previousIndex];
    const incoming = elements[currentIndex];

    const options = {
      duration,
      easing: "ease-in-out",
      fill: "both",
    };

    // 後始末ようのオブジェクトを作り、
    // アニメーションをする命令
    const outgoingAnimation = outgoing.animate(
      [
        { transform: "translateX(0)"},
        { transform: "translateX(-100%)"},
      ],       
      options
    );
    
    const incomingAnimation = incoming.animate(
      [
        { transform: "translateX(100%)"},
        { transform: "translateX(0)"},
      ], 
      options
    );

    previousIndexRef.current = currentIndex;

    return () => {
      outgoingAnimation.cancel();
      incomingAnimation.cancel();
    };
  }, [currentIndex, duration]);

  // 自動再生
  useEffect(() => {
    if (!isPlaying || slideCount < 2) return;

    const timeId = window.setInterval(() => {
        setCurrentIndex((prev) => (
          (prev + 1) % slideCount
        ));        
      }, interval);

    return () => {
      window.clearInterval(timeId);
    };
  }, [isPlaying, slideCount, interval]);

  return (
    <div className={`${styles.slider} ${className}`}>
      <div 
        ref={stageRef}
        className={styles.stage}
      >
        {
          slides.map((slide, index) => (
            <div 
              key={slide.key}
              className={styles.slide}
              style={{
                transform: index === currentIndex 
                  ? "translateX(0)"
                  : "translateX(100%)",
              }}
              aria-hidden={index !== currentIndex}
              inert={index !== currentIndex}
            >
              {slide}
            </div>
          ))
        }
      </div>
      
      {
        slideCount > 1 && (
          <button
            type="button"
            className={styles.playButton}
            onClick={togglePlay}
          >
            {isPlaying ? "自動再生を停止" : "自動再生"}
          </button>
        )
      }
    </div>
  );
}