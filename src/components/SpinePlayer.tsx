import React, { useEffect, useRef } from 'react';
import * as PIXI from 'pixi.js';
import 'pixi-spine';
import { Spine } from 'pixi-spine';

interface SpinePlayerProps {
    skeletonUrl: string;
    atlasUrl: string;
    animationName?: string;
    scale?: number;
}

export const SpinePlayer: React.FC<SpinePlayerProps> = ({
    skeletonUrl,
    atlasUrl,
    animationName = 'idle',
    scale = 0.5
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const appRef = useRef<PIXI.Application | null>(null);
    const spineRef = useRef<Spine | null>(null);

    const playAnimation = (
    name: string,
    loop: boolean = true
) => {
    if (!spineRef.current) return;

    const animationExists =
        spineRef.current.state.data.skeletonData.findAnimation(name);

    if (!animationExists) {
        console.warn(`Animation "${name}" not found`);
        return;
    }

    spineRef.current.skeleton.setToSetupPose();

    spineRef.current.state.setAnimation(
        0,
        name,
        loop
    );

    console.log(`Playing: ${name}`);
};
    const stop = () => {
        console.log('[SpinePlayer] Stopping animations');
        if (spineRef.current) {
            spineRef.current.state.setEmptyAnimation(0, 0.2);
        }
    };

    useEffect(() => {
        if (!containerRef.current) return;

        let isCancelled = false;

        const app = new PIXI.Application({
            background: '#0a0a0a',
            resizeTo: window,
            antialias: true,
            resolution: window.devicePixelRatio || 1,
            autoDensity: true,
        });

        appRef.current = app;
        containerRef.current.appendChild(app.view as HTMLCanvasElement);

        const initSpine = async () => {
            try {
                // LOAD SPINE JSON
                const asset = await PIXI.Assets.load(skeletonUrl);
                
                if (isCancelled) return;

                console.log('[SpinePlayer] Asset loaded:', asset);

                const spineData = asset.spineData || asset;

                if (!spineData) {
                    console.error('[SpinePlayer] No spine data found in asset:', asset);
                    return;
                }

                // CREATE SPINE CHARACTER
                const spineCharacter = new Spine(spineData as any);
                
                if (isCancelled) return;
                
                spineRef.current = spineCharacter;

                // Auto-detect animation
                const finalAnim = spineCharacter.state.data.skeletonData.findAnimation(animationName)
                    ? animationName
                    : spineCharacter.state.data.skeletonData.animations[0].name;

                spineCharacter.state.setAnimation(0, finalAnim, true);
                
                // Responsive scaling and positioning
                const updateScale = () => {
                    if (!app.renderer || !spineCharacter.width) return;
                    const isMobileLocal = window.innerWidth < 768;
                    const targetWidth = app.screen.width * (isMobileLocal ? 0.7 : 0.4);
                    const responsiveScale = targetWidth / spineCharacter.width;
                    spineCharacter.scale.set(responsiveScale * (scale / 0.5));
                    spineCharacter.x = app.screen.width / 2;
                    spineCharacter.y = app.screen.height * (isMobileLocal ? 0.8 : 0.85);
                };

                updateScale();
                
                if (app.stage) {
                    app.stage.addChild(spineCharacter);
                }

                // Re-center on resize
                app.renderer.on('resize', updateScale);

            } catch (error) {
                if (!isCancelled) {
                    console.error('[SpinePlayer] Failed to load Spine:', error);
                }
            }
        };

        initSpine();

        return () => {
            isCancelled = true;
            app.destroy(true, { children: true, texture: true, baseTexture: true });
            spineRef.current = null;
        };
    }, [skeletonUrl, atlasUrl, animationName, scale]);

    const isMobile = window.innerWidth < 768;

    const buttonStyle: React.CSSProperties = {
        padding: isMobile ? '8px 12px' : '12px 24px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        color: '#fff',
        cursor: 'pointer',
        fontSize: isMobile ? '11px' : '14px',
        fontWeight: 600,
        letterSpacing: '1px',
        textTransform: 'uppercase',
        transition: 'all 0.2s ease',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: isMobile ? '70px' : '120px',
        outline: 'none',
        pointerEvents: 'auto',
        userSelect: 'none',
    };

    return (
        <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#0a0a0a', overflow: 'hidden' }}>
            {/* The PIXI Canvas Container */}
            <div ref={containerRef} style={{ width: '100%', height: '100%', pointerEvents: 'none' }} />
            
            {/* Control Panel */}
            <div style={{
                position: 'absolute',
                bottom: isMobile ? '20px' : '40px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: isMobile ? '8px' : '16px',
                zIndex: 999,
                padding: isMobile ? '12px' : '20px',
                background: 'rgba(0, 0, 0, 0.5)',
                borderRadius: '24px',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                pointerEvents: 'auto',
                maxWidth: '95vw',
                overflowX: 'auto',
                scrollbarWidth: 'none'
            }}>
                <button 
                    id="btn-idle"
                    onClick={() => playAnimation('idle')}
                    style={buttonStyle}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    IDLE
                </button>
                <button 
                    id="btn-run"
                    onClick={() => playAnimation('run')}
                    style={buttonStyle}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 211, 172, 0.3)';
                        e.currentTarget.style.borderColor = 'rgba(0, 211, 172, 0.5)';
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    RUN
                </button>
                <button 
                    id="btn-jump"
                    // onClick={() => playAnimation('jump', false)}
                    onClick={() => {
    playAnimation('jump', false);

    spineRef.current?.state.addAnimation(
        0,
        'idle',
        true,
        0
    );
}}
                    style={buttonStyle}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 100, 100, 0.3)';
                        e.currentTarget.style.borderColor = 'rgba(255, 100, 100, 0.5)';
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    JUMP
                </button>
                <button 
                    id="btn-stop"
                    onClick={stop}
                    style={{
                        ...buttonStyle,
                        background: 'rgba(255, 50, 50, 0.15)',
                        borderColor: 'rgba(255, 50, 50, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 50, 50, 0.4)';
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 50, 50, 0.15)';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    STOP
                </button>
            </div>

            <style>{`
                button:active {
                    transform: scale(0.95) !important;
                    background: rgba(255, 255, 255, 0.3) !important;
                }
            `}</style>
        </div>
    );
};
