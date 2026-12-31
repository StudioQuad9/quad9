// @/components/ui/SliderFade/index.jsx

"use client";

// Children：Reactが用意している、children を扱うための機能をまとめたオブジェクトです。
// コンポーネントでJSXを囲っていったらスライドを実装させるための工夫。
import { Children, useState, useEffect, useRef } from "react";
import styles from "./SliderFade.module.scss";

export default function SliderFade({
  children,
  interval = 4000,
  duration = 800,
  className = ""
}) {
  // 渡された中身を、配列として扱える形にして、slides に入れる。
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
    const preivousIndex = previousIndexRef.current;

    if (preivousIndex === currentIndex) return;

    const elements = stageRef.current.children;
    const outgoing = elements[preivousIndex];
    const incoming = elements[currentIndex];

    const options = {
      duration,
      easing: "ease-in-out",
      fill: "both",
    };

    // 後始末ようのオブジェクトを作り、
    // アニメーションをする命令
    const outgoingAnimation = outgoing.animate(
      [{ opacity: 1 }, { opacity: 0 }], 
      options
    );
    
    const incomingAnimation = incoming.animate(
      [{ opacity: 0 }, { opacity: 1 }], 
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

    // setInterval() が返す、タイマーを識別するIDを変数に格納する。
    // そして、setCurrentIndex更新関数でインデックスを一つずつカウントアップする仕組み。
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
                opacity: index === currentIndex ? 1 : 0,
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