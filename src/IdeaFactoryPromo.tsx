import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const THEME = {
  bg: '#0E1520',
  surface: 'rgba(18, 28, 44, 0.88)',
  cobalt: '#388BFF',
  gold: '#F5B74F',
  titanium: '#6E7785',
  text: '#F8FAFC',
  muted: '#AAB7C8',
};

const FONT = "'IBM Plex Sans Arabic', 'Cairo', 'Tajawal', 'Noto Sans Arabic', sans-serif";

const SCENES = {
  hook: {from: 0, duration: 105},
  script: {from: 105, duration: 120},
  design: {from: 225, duration: 120},
  timeline: {from: 345, duration: 135},
  outro: {from: 480, duration: 105},
};

export const TOTAL_DURATION_FRAMES = 585;

const clamp = (value: number, input: [number, number], output: [number, number]) =>
  interpolate(value, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const CinematicBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const gridY = (frame * 0.4) % 80;
  const driftX = Math.sin(frame / 65) * 40;
  const driftY = Math.cos(frame / 80) * 30;

  return (
    <AbsoluteFill style={{backgroundColor: THEME.bg, overflow: 'hidden'}}>
      <div style={{
        position: 'absolute', width: 900, height: 900, borderRadius: '50%',
        top: -180 + driftY, right: -180 + driftX,
        background: 'radial-gradient(circle, rgba(56,139,255,.24), transparent 70%)',
        filter: 'blur(42px)',
      }} />
      <div style={{
        position: 'absolute', width: 780, height: 780, borderRadius: '50%',
        bottom: -220 - driftY, left: -200 - driftX,
        background: 'radial-gradient(circle, rgba(245,183,79,.15), transparent 70%)',
        filter: 'blur(52px)',
      }} />
      <AbsoluteFill style={{
        backgroundImage: 'linear-gradient(to right, rgba(110,119,133,.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(110,119,133,.075) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
        backgroundPosition: `0px ${gridY}px`,
        maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 85%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, black 35%, transparent 85%)',
      }} />
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: 0.035, pointerEvents: 'none'}}>
        <filter id="idea-factory-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#idea-factory-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const ProgressBarRTL: React.FC<{activeIndex: number}> = ({activeIndex}) => {
  const frame = useCurrentFrame();
  const scenes = Object.values(SCENES);

  return (
    <div style={{
      position: 'absolute', top: 110, left: 72, right: 72,
      display: 'flex', flexDirection: 'row-reverse', gap: 14, zIndex: 30,
    }}>
      {scenes.map((scene, index) => {
        const progress = index < activeIndex ? 1 : index > activeIndex ? 0 :
          interpolate(frame - scene.from, [0, scene.duration], [0, 1], {
            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
          });
        return (
          <div key={index} style={{
            flex: 1, height: 6, borderRadius: 999,
            backgroundColor: 'rgba(110,119,133,.3)',
            overflow: 'hidden', display: 'flex', justifyContent: 'flex-end',
          }}>
            <div style={{
              width: `${progress * 100}%`, height: '100%', borderRadius: 999,
              backgroundColor: index === activeIndex ? THEME.cobalt : THEME.gold,
              boxShadow: index === activeIndex ? '0 0 12px rgba(56,139,255,.7)' : 'none',
            }} />
          </div>
        );
      })}
    </div>
  );
};

const SceneTitle: React.FC<{text: string; sub?: string}> = ({text, sub}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 16, stiffness: 140}});
  return (
    <div style={{
      position: 'absolute', top: 230, left: 72, right: 72,
      textAlign: 'center', direction: 'rtl',
      transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px)`,
      opacity: interpolate(enter, [0, 0.7], [0, 1], {extrapolateRight: 'clamp'}),
      zIndex: 10,
    }}>
      <div style={{
        fontFamily: FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.45,
        color: THEME.text, textShadow: '0 8px 32px rgba(0,0,0,.45)',
      }}>{text}</div>
      {sub ? <div style={{
        marginTop: 12, fontFamily: FONT, fontSize: 34, fontWeight: 500,
        lineHeight: 1.5, color: THEME.muted,
      }}>{sub}</div> : null}
    </div>
  );
};

const GlassCard: React.FC<{
  children: React.ReactNode; width?: number; height?: number;
}> = ({children, width = 820, height = 500}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 15, stiffness: 125}});
  const floatY = Math.sin(frame / 22) * 8;
  return (
    <div style={{
      position: 'absolute', top: '56%', left: '50%', width, height,
      transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${interpolate(enter, [0, 1], [.88, 1])})`,
      opacity: interpolate(enter, [0, .6], [0, 1], {extrapolateRight: 'clamp'}),
      borderRadius: 42, background: THEME.surface,
      border: '1.5px solid rgba(110,119,133,.42)',
      boxShadow: '0 32px 80px rgba(0,0,0,.52), inset 0 1px 0 rgba(248,250,252,.14)',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>{children}</div>
  );
};

const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const ring = interpolate(frame, [0, 38], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const circumference = 2 * Math.PI * 135;
  const pulse = 1 + Math.sin(frame / 10) * .04;
  const wordScale = interpolate(frame, [40, 58, 76], [1, 1.08, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill>
      <SceneTitle text="من جملة واحدة" sub="إلى فيديو يخطف الانتباه!" />
      <GlassCard>
        <div style={{position: 'relative', width: 340, height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pulse})`}}>
          <svg width="340" height="340" style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
            <circle cx="170" cy="170" r="135" stroke="rgba(56,139,255,.18)" strokeWidth="12" fill="none" />
            <circle cx="170" cy="170" r="135" stroke={THEME.cobalt} strokeWidth="12" strokeLinecap="round" fill="none"
              strokeDasharray={circumference} strokeDashoffset={circumference * (1 - ring)}
              style={{filter: 'drop-shadow(0 0 18px rgba(56,139,255,.75))'}} />
          </svg>
          <span style={{fontFamily: FONT, fontSize: 82, fontWeight: 800, color: THEME.gold, transform: `scale(${wordScale})`, textShadow: '0 0 28px rgba(245,183,79,.45)'}}>فكرة</span>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

const SceneScript: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cards = [
    {color: '#21334E', accent: THEME.cobalt, delay: 0, dark: false},
    {color: '#F1F5F9', accent: THEME.cobalt, delay: 10, dark: true},
    {color: '#1B293F', accent: THEME.gold, delay: 20, dark: false},
  ];
  return (
    <AbsoluteFill>
      <SceneTitle text="نكتب السيناريو" sub="ونخطط لكل مشهد بدقة" />
      <GlassCard>
        <div style={{display: 'flex', flexDirection: 'row-reverse', gap: 28, alignItems: 'center'}}>
          {cards.map((card, index) => {
            const p = spring({frame: Math.max(0, frame - card.delay), fps, config: {damping: 14, stiffness: 130}});
            return (
              <div key={index} style={{
                width: 200, height: 300, borderRadius: 24, backgroundColor: card.color,
                border: '1.5px solid rgba(110,119,133,.35)', boxShadow: '0 22px 44px rgba(0,0,0,.35)',
                transform: `translateY(${interpolate(p, [0, 1], [70, index === 1 ? -18 : 12])}px) scale(${interpolate(p, [0, 1], [.85, index === 1 ? 1.06 : .96])})`,
                opacity: interpolate(p, [0, .5], [0, 1], {extrapolateRight: 'clamp'}),
                padding: '38px 26px', display: 'flex', flexDirection: 'column', gap: 22,
              }}>
                {Array.from({length: 4}).map((_, line) => {
                  const reveal = interpolate(frame - (card.delay + 14 + line * 8), [0, 14], [0, 1], {
                    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
                  });
                  return <div key={line} style={{
                    height: 12, borderRadius: 99, width: `${(line === 3 ? 62 : 95) * reveal}%`,
                    marginLeft: 'auto',
                    backgroundColor: line === 0 ? card.accent : card.dark ? 'rgba(14,21,32,.28)' : 'rgba(248,250,252,.35)',
                  }} />;
                })}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

const SceneDesign: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const click = spring({frame: Math.max(0, frame - 35), fps, config: {damping: 12, stiffness: 180}});
  const blockScale = interpolate(frame, [25, 45, 70, 95], [1, 1.07, .98, 1.04], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const accentX = interpolate(frame, [0, 60, 110], [-20, 150, 40], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  const accentRotate = interpolate(frame, [0, 110], [0, 180]);
  return (
    <AbsoluteFill>
      <SceneTitle text="نمنحها الحركة" sub="نصمم العناصر ونبث فيها الحياة" />
      <GlassCard>
        <div style={{position: 'relative', display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: 36, width: 680}}>
          <div style={{flex: 1, height: 330, borderRadius: 28, backgroundColor: '#E2E8F0', padding: 34, position: 'relative', overflow: 'hidden'}}>
            <div style={{width: '100%', height: 118, borderRadius: 18, backgroundColor: THEME.cobalt, transform: `scale(${blockScale})`, boxShadow: '0 14px 28px rgba(56,139,255,.4)'}} />
            <div style={{marginTop: 28, display: 'flex', flexDirection: 'column', gap: 14}}>
              <div style={{width: '82%', height: 12, borderRadius: 99, backgroundColor: '#64748B', marginLeft: 'auto'}} />
              <div style={{width: '60%', height: 12, borderRadius: 99, backgroundColor: '#94A3B8', marginLeft: 'auto'}} />
            </div>
            <div style={{position: 'absolute', bottom: 28, left: 36 + accentX, width: 34, height: 34, borderRadius: 10, backgroundColor: THEME.gold, transform: `rotate(${accentRotate}deg)`, boxShadow: '0 0 18px rgba(245,183,79,.6)'}} />
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
            {[THEME.cobalt, THEME.gold, '#2A3B55'].map((color, index) => (
              <div key={index} style={{
                width: 112, height: 62, borderRadius: 16, backgroundColor: color,
                transform: index === 1 ? `translateX(${interpolate(click, [0, 1], [0, -10])}px) scale(${1 + click * .08})` : 'none',
                boxShadow: index === 1 ? '0 0 24px rgba(245,183,79,.55)' : '0 10px 20px rgba(0,0,0,.28)',
                border: index === 1 ? '2px solid rgba(255,255,255,.75)' : '1px solid rgba(255,255,255,.12)',
              }} />
            ))}
          </div>
          <div style={{position: 'absolute', bottom: 50, right: 85 + click * 13, width: 10, height: 44, borderRadius: 8, backgroundColor: THEME.gold, transform: 'rotate(-28deg)', opacity: .9}} />
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

const SceneTimeline: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [10, 125], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const previewX = interpolate(progress, [0, 1], [40, 510]);
  const previewRotation = interpolate(progress, [0, 1], [0, 54]);
  return (
    <AbsoluteFill>
      <SceneTitle text="فيديو متكامل" sub="نجمع المشاهد في إيقاع واحد" />
      <GlassCard height={530}>
        <div style={{width: 680, display: 'flex', flexDirection: 'column', gap: 34}}>
          <div style={{height: 220, borderRadius: 24, backgroundColor: '#0A101B', border: '1.5px solid rgba(110,119,133,.35)', position: 'relative', overflow: 'hidden'}}>
            <div style={{
              position: 'absolute', top: '50%', left: previewX, width: 96, height: 96,
              borderRadius: 24, backgroundColor: THEME.cobalt,
              transform: `translateY(-50%) rotate(${previewRotation}deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 32px rgba(56,139,255,.5)',
            }}>
              <div style={{width: 44, height: 44, borderRadius: '50%', backgroundColor: THEME.gold}} />
            </div>
            <div style={{position: 'absolute', right: 24, top: 20, color: THEME.muted, fontFamily: FONT, fontSize: 20}}>معاينة حية</div>
          </div>
          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 18}}>
            {[
              {width: '48%', left: '6%', color: THEME.cobalt},
              {width: '64%', left: '16%', color: THEME.gold},
              {width: '78%', left: '4%', color: '#4E82C6'},
            ].map((track, index) => (
              <div key={index} style={{height: 24, borderRadius: 99, backgroundColor: 'rgba(110,119,133,.22)', position: 'relative', overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: track.left, width: track.width, height: '100%', borderRadius: 99, backgroundColor: track.color}} />
              </div>
            ))}
            <div style={{position: 'absolute', top: -12, bottom: -12, left: `${progress * 96}%`, width: 6, borderRadius: 99, backgroundColor: THEME.text, boxShadow: '0 0 18px rgba(248,250,252,.85)'}} />
          </div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const sheenX = interpolate(frame, [10, 58], [-450, 950], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  const pulse = 1 + Math.sin(frame / 11) * .035;
  return (
    <AbsoluteFill>
      <GlassCard width={820} height={470}>
        <div style={{position: 'absolute', top: -100, bottom: -100, left: sheenX, width: 180, background: 'linear-gradient(90deg, transparent, rgba(248,250,252,.16), transparent)', transform: 'skewX(-22deg)', pointerEvents: 'none'}} />
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, direction: 'rtl', textAlign: 'center'}}>
          <div style={{width: 180, height: 8, borderRadius: 99, backgroundColor: THEME.gold, boxShadow: '0 0 22px rgba(245,183,79,.65)'}} />
          <div style={{fontFamily: FONT, fontSize: 78, fontWeight: 800, lineHeight: 1.4, color: THEME.text}}>مُنتَج من جملة</div>
          <div style={{fontFamily: FONT, fontSize: 42, fontWeight: 700, color: THEME.gold, transform: `scale(${pulse})`, textShadow: '0 0 24px rgba(245,183,79,.45)'}}>حوّل فكرتك إلى فيديو</div>
        </div>
      </GlassCard>
    </AbsoluteFill>
  );
};

export const IdeaFactoryPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const active = frame < SCENES.script.from ? 0 :
    frame < SCENES.design.from ? 1 :
    frame < SCENES.timeline.from ? 2 :
    frame < SCENES.outro.from ? 3 : 4;

  return (
    <AbsoluteFill style={{fontFamily: FONT, backgroundColor: THEME.bg}}>
      <CinematicBackground />
      <ProgressBarRTL activeIndex={active} />
      <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.duration}><SceneHook /></Sequence>
      <Sequence from={SCENES.script.from} durationInFrames={SCENES.script.duration}><SceneScript /></Sequence>
      <Sequence from={SCENES.design.from} durationInFrames={SCENES.design.duration}><SceneDesign /></Sequence>
      <Sequence from={SCENES.timeline.from} durationInFrames={SCENES.timeline.duration}><SceneTimeline /></Sequence>
      <Sequence from={SCENES.outro.from} durationInFrames={SCENES.outro.duration}><SceneOutro /></Sequence>
    </AbsoluteFill>
  );
};

// The CI workflow validates the final MP4 stream metadata after rendering.
