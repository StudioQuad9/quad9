// @/components/ui/Tabs/index.jsx

"use client";

import { 
  Children,
  isValidElement,
  useState,
  useRef,
  useId,
} from "react";
import styles from "./Tabs.module.scss";

export default function Tabs({ children, ariaLabel = "タブ切替"}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const id = useId();

  const tabs = Children.toArray(children).filter(isValidElement);

  const handleKeyDown = (event, index) => {
    let nextIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % tabs.length;
        break;
        
      case "ArrowLeft":
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = tabs.length - 1;
        break;
      
      default: return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className={styles.tabs}>
      <div 
        className={styles.tabList}
        role="tablist"
        aria-label={ariaLabel}
      >
        {
          tabs.map((tab, index) => (
            <button
              key={tab.key ?? index}
              ref={(element) => tabRefs.current[index] = element}
              type="button"
              id={`${id}-tab-${index}`}
              className={styles.tabButton}
              role="tab"
              aria-selected={activeIndex === index}
              aria-controls={`${id}-panel-${index}`}
              tabIndex={activeIndex === index ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.props.label}
            </button>
          ))
        }
      </div>

      {
        tabs.map((tab, index) => (
          <div 
            key={tab.key ?? index}
            id={`${id}-panel-${index}`}
            className={styles.panel}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            hidden={activeIndex !== index}
            tabIndex={0}
          >
            {tab}
          </div>
        ))
      }
    </div>
  );
}

export function Tab({ children }) {
  return children;
}