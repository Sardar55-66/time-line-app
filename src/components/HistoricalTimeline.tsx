import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { gsap } from 'gsap';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, FreeMode, Pagination } from 'swiper/modules';
import { TimelineData } from '../types';
import './HistoricalTimeline.css';

const ArrowLeft: React.FC<{ size?: { width: number; height: number } }> = ({ size = { width: 10, height: 14 } }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size.width} height={size.height} viewBox="0 0 10 14" fill="none">
    <path d="M8.49988 0.750001L2.24988 7L8.49988 13.25" stroke="#42567A" strokeWidth="2"/>
  </svg>
);

const ArrowRight: React.FC<{ size?: { width: number; height: number } }> = ({ size = { width: 10, height: 14 } }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size.width} height={size.height} viewBox="0 0 10 14" fill="none">
    <path d="M1.50012 0.750001L7.75012 7L1.50012 13.25" stroke="#42567A" strokeWidth="2"/>
  </svg>
);

const HOURS = [1, 3, 5, 7, 9, 11];
const ANGLES = HOURS.map(h => h * 30);
const TARGET_ANGLE = -30;
const RADIUS = 265;

const calculatePosition = (angle: number) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: Math.cos(rad) * RADIUS,
    y: Math.sin(rad) * RADIUS
  };
};

const calculateAngles = (periodsCount: number) => {
  if (periodsCount <= 6) {
    return HOURS.slice(0, periodsCount).map(h => h * 30);
  }
  return Array.from({ length: periodsCount }, (_, i) => (i * 360 / periodsCount));
};

interface HistoricalTimelineProps {
  data: TimelineData;
  title?: string;
}

const HistoricalTimeline: React.FC<HistoricalTimelineProps> = ({ 
  data, 
  title = "Исторические даты" 
}) => {
  const [activePeriod, setActivePeriod] = useState(5);
  const [swiper, setSwiper] = useState<any>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [expandedDot, setExpandedDot] = useState(5);
  const [isMobile, setIsMobile] = useState(false);

  const updateSwiperClasses = (swiper: any) => {
    const container = document.querySelector('.timeline__swiper-container');
    if (container) {
      container.classList.remove('swiper-at-start', 'swiper-at-end');
      if (swiper.isBeginning) {
        container.classList.add('swiper-at-start');
      }
      if (swiper.isEnd) {
        container.classList.add('swiper-at-end');
      }
    }
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const timelineRef = useRef<HTMLDivElement>(null);
  const dottedCircleRef = useRef<HTMLDivElement>(null);
  const dotsRefs = useRef<(HTMLDivElement | null)[]>([]);

  const periods = useMemo(() => data.periods, [data.periods]);
  const angles = useMemo(() => calculateAngles(periods.length), [periods.length]);

  useEffect(() => {
    gsap.fromTo(
      timelineRef.current,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
    );
  }, []);

  useEffect(() => {
    if (swiper && activePeriod !== swiper.activeIndex) {
      swiper.slideTo(activePeriod);
    }
  }, [activePeriod, swiper]);

  const animateRotation = useCallback((index: number) => {
    const currentAngle = angles[index];
    const rotationDiff = TARGET_ANGLE - currentAngle;

    if (dottedCircleRef.current) {
      setIsRotating(true);
      setExpandedDot(-1);

      gsap.to(dottedCircleRef.current, {
        rotation: rotationDiff,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => {
          const rotationValue = gsap.getProperty(dottedCircleRef.current!, 'rotation') as number;

          dotsRefs.current.forEach(dotRef => {
            const numberEl = dotRef?.querySelector('.timeline__dot-number') as HTMLElement;
            if (numberEl) {
              numberEl.style.transform = `rotate(${-rotationValue}deg)`;
            }
          });
        },
        onComplete: () => {
          setIsRotating(false);
          setExpandedDot(index);

          const finalRotation = TARGET_ANGLE - angles[index];
          dotsRefs.current.forEach(dotRef => {
            const numberEl = dotRef?.querySelector('.timeline__dot-number') as HTMLElement;
            if (numberEl) {
              numberEl.style.transform = `rotate(${-finalRotation}deg)`;
            }
          });
        }
      });
    }
  }, []);

  const animateBigNumbers = useCallback(() => {
    const numbers = document.querySelectorAll('.timeline__big-number');
    gsap.fromTo(
      numbers,
      { scale: 0.8, opacity: 0.5 },
      { scale: 1, opacity: 1, duration: 0.5, stagger: 0.1 }
    );
  }, []);

  const handlePeriodChange = useCallback(
    (index: number) => {
      setActivePeriod(index);
      animateRotation(index);
      animateBigNumbers();
    },
    [animateRotation, animateBigNumbers]
  );

  return (
    <div className="timeline" ref={timelineRef}>
      <header className="timeline__header">
        <div className="timeline__title-section">
          <div className="timeline__gradient-bar" />
          <h2 className="timeline__title">{title}</h2>
        </div>
      </header>

      <main className="timeline__main">
        <div className="timeline__circle-container">
          <div className="timeline__circle">
            <div className="timeline__dotted-circle" ref={dottedCircleRef}>
              {periods.map((period, index) => {
                const { x, y } = calculatePosition(angles[index]);
                const isActive = index === activePeriod;
                const isExpanded = index === expandedDot;

                return (
                  <div
                    key={period.id}
                    ref={el => (dotsRefs.current[index] = el)}
                    className={`timeline__dot ${isExpanded ? 'timeline__dot--expanded' : ''} ${isActive ? 'timeline__dot--active' : ''}`}
                    style={{
                      '--x': `${x}px`,
                      '--y': `${y}px`,
                    } as React.CSSProperties}
                    onClick={() => handlePeriodChange(index)}
                  >
                    <span className="timeline__dot-number">{index + 1}</span>
                  </div>
                );
              })}
            </div>

            {!isRotating && expandedDot >= 0 && periods[expandedDot] && (
              <div
                className="timeline__label"
                style={{
                  position: 'absolute',
                  left: '77%',
                  top: '43%',
                  transform: 'translate(130px, -115px)',
                  whiteSpace: 'nowrap'
                }}
              >
                <span className="timeline__science-label">
                  {periods[expandedDot].label || ''}
                </span>
              </div>
            )}

            <div className="timeline__big-numbers">
              <span className="timeline__big-number timeline__big-number--start">
                {periods[activePeriod]?.startYear || periods[0]?.startYear}
              </span>
              <span className="timeline__big-number timeline__big-number--end">
                {periods[activePeriod]?.endYear || periods[0]?.endYear}
              </span>
            </div>
          </div>
        </div>

        <div className="timeline__mobile-dates">
          <div className="timeline__mobile-year-start">
            {periods[activePeriod]?.startYear || periods[0]?.startYear}
          </div>
          <div className="timeline__mobile-year-end">
            {periods[activePeriod]?.endYear || periods[0]?.endYear}
          </div>
        </div>

        <div className="timeline__mobile-divider"></div>

        <nav className="timeline__pagination">
          <div className="timeline__events-pagination">
            <span className="timeline__page-info">
              {String(activePeriod + 1).padStart(2, '0')}/{String(periods.length).padStart(2, '0')}
            </span>
            <div className="timeline__navigation">
              <button
                className="timeline__nav-btn timeline__nav-btn--prev"
                onClick={() => handlePeriodChange((activePeriod - 1 + periods.length) % periods.length)}
              >
                <ArrowLeft size={isMobile ? { width: 3.12, height: 6.25 } : { width: 6.25, height: 12.25 }} />
              </button>
              <button
                className="timeline__nav-btn timeline__nav-btn--next"
                onClick={() => handlePeriodChange((activePeriod + 1) % periods.length)}
              >
                <ArrowRight size={isMobile ? { width: 3.12, height: 6.25 } : { width: 6.25, height: 12.25 }} />
              </button>
            </div>
          </div>
          <div className="swiper-pagination"></div>
        </nav>
      </main>

      <section className="timeline__events">
        <div className="timeline__swiper-container">
          <div className="timeline__swiper-nav-wrapper timeline__swiper-nav-wrapper--prev">
            <button 
              className="timeline__swiper-nav-btn timeline__swiper-nav-btn--prev timeline__swiper-nav-btn--first"
              onClick={() => swiper?.slidePrev()}
            >
              <ArrowLeft size={{ width: 5, height: 10 }} />
            </button>
          </div>
          <Swiper
            modules={[Mousewheel, FreeMode, Pagination]}
            onSwiper={(swiper) => {
              setSwiper(swiper);
              updateSwiperClasses(swiper);
            }}
            onSlideChange={(swiper) => {
              updateSwiperClasses(swiper);
            }}
            className="timeline__swiper"
            breakpoints={{ 
              768: { slidesPerView: 3, spaceBetween: 30 },
              480: { slidesPerView: 2, spaceBetween: 15 }
            }}
            mousewheel={{
              forceToAxis: true,
              sensitivity: 1,
              releaseOnEdges: true
            }}
            freeMode={{
              enabled: true,
              momentum: true,
              momentumRatio: 0.25,
              momentumVelocityRatio: 0.25
            }}
            grabCursor={true}
            resistance={true}
            resistanceRatio={0.85}
            pagination={{
              clickable: true,
              el: '.swiper-pagination',
              type: 'bullets',
              dynamicBullets: false,
              dynamicMainBullets: 6,
              renderBullet: function (index, className) {
                if (index < 6) {
                  return '<span class="' + className + '"></span>';
                }
                return '';
              }
            }}
            loop={false}
          >
            {periods[activePeriod]?.events?.map((event, index) => (
              <SwiperSlide key={index} className="timeline__slide">
                <div className="timeline__event">
                  <div className="timeline__event-year">{event.year}</div>
                  <div className="timeline__event-description">{event.description}</div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="timeline__swiper-nav-wrapper timeline__swiper-nav-wrapper--next">
            <button 
              className="timeline__swiper-nav-btn timeline__swiper-nav-btn--next timeline__swiper-nav-btn--last"
              onClick={() => swiper?.slideNext()}
            >
              <ArrowRight size={{ width: 5, height: 10 }} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HistoricalTimeline;