/**
 * Main Web App Controller for JAVEED's 17th Birthday Surprise
 */

document.addEventListener('DOMContentLoaded', () => {
    // Javeed's Hardcoded Birthday Data
    const appState = {
        brotherName: "JAVEED",
        brotherAge: "17",
        birthDate: "01/08/2026",
        balloonScore: 0,
        quizScore: 0,
        easterEggClicks: 0,
        envelopeMessages: [
            { 
                label: "Memory #1", 
                title: "To My Extraordinary Brother, Javeed", 
                text: "Happy 17th Birthday, Javeed! From our childhood games to building epic memories together, you've always been my partner in crime and my best friend." 
            },
            { 
                label: "Wisdom", 
                title: "Leveling Up to 17!", 
                text: "17 is a magnificent milestone, Javeed. Your strength, humor, intelligence, and kind heart inspire everyone around you. Keep shooting for the stars!" 
            },
            { 
                label: "Wishes", 
                title: "To Endless Dreams & Success", 
                text: "May this 17th year bring you boundless joy, thrilling adventures, and all the success you deserve. No matter where life takes us, you'll always be my hero!" 
            }
        ]
    };

    // Custom Cursor
    const cursor = document.getElementById('custom-cursor');
    if (cursor) {
        window.addEventListener('mousemove', (e) => {
            cursor.style.left = `${e.clientX}px`;
            cursor.style.top = `${e.clientY}px`;
        });
        document.querySelectorAll('button, a, .glass-card, .gift-box, .envelope, .balloon, .treasure-chest, .cake-container').forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('active'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
        });
    }

    // Audio Control
    const audioBtn = document.getElementById('audio-toggle-btn');
    if (audioBtn) {
        audioBtn.addEventListener('click', () => {
            if (window.soundEngine) {
                const isMuted = window.soundEngine.toggleMute();
                audioBtn.innerHTML = isMuted ? '<i class="lucide-volume-x">🔇</i>' : '<i class="lucide-volume-2">🔊</i>';
            }
        });
    }

    // --------------------------------------------------------------------------
    // STAGE 0: LANDING TYPING & TAP TO BEGIN BUTTON
    // --------------------------------------------------------------------------
    const typingTextEl = document.getElementById('typing-text');
    const beginBtn = document.getElementById('begin-btn');
    const fullText = "Someone very special has a surprise waiting for Javeed...";
    let textIdx = 0;

    function typeWriter() {
        if (textIdx < fullText.length) {
            typingTextEl.textContent += fullText.charAt(textIdx);
            textIdx++;
            setTimeout(typeWriter, 55);
        } else {
            showBeginButton();
        }
    }
    typeWriter();

    // Fallback timer: Reveal button after 3 seconds
    setTimeout(showBeginButton, 3000);

    function showBeginButton() {
        if (beginBtn && beginBtn.style.display !== 'inline-flex') {
            beginBtn.style.display = 'inline-flex';
            gsap.fromTo(beginBtn, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.7)" });
        }
    }

    if (beginBtn) {
        beginBtn.addEventListener('click', (e) => {
            e.stopPropagation();

            // 1. Audio setup
            try {
                if (window.soundEngine) {
                    window.soundEngine.init();
                    window.soundEngine.startAmbientBgm();
                    window.soundEngine.playWarp();
                }
            } catch (err) {
                console.warn("Audio start notice:", err);
            }

            // 2. Space particle warp
            try {
                if (window.particleEngine) {
                    window.particleEngine.triggerSpaceWarp(2200);
                }
            } catch (err) {
                console.warn("Particle warp notice:", err);
            }

            // 3. Smooth transition to Intro Stage
            const landingStage = document.getElementById('stage-landing');
            const stageIntro = document.getElementById('stage-intro');
            const mainStages = document.getElementById('main-stages');

            gsap.to(landingStage, {
                opacity: 0,
                duration: 0.8,
                onComplete: () => {
                    landingStage.style.display = 'none';
                    landingStage.classList.add('hidden');

                    if (stageIntro) {
                        stageIntro.classList.remove('hidden');
                        stageIntro.classList.add('active');
                        gsap.fromTo(stageIntro, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" });
                    }
                    if (mainStages) {
                        mainStages.classList.remove('hidden');
                    }
                }
            });
        });
    }

    // --------------------------------------------------------------------------
    // STAGE 1: CINEMATIC INTRO GIFT BOX
    // --------------------------------------------------------------------------
    const giftBox = document.getElementById('gift-box');
    if (giftBox) {
        giftBox.addEventListener('click', () => {
            try {
                if (window.soundEngine) window.soundEngine.playFireworks();
                if (window.particleEngine) {
                    window.particleEngine.launchFirework(window.innerWidth / 2, window.innerHeight / 2);
                    window.particleEngine.triggerConfettiBurst(160);
                }
            } catch (e) {}

            gsap.to(giftBox, {
                scale: 2.2,
                opacity: 0,
                rotation: 360,
                duration: 0.9,
                ease: "power2.in",
                onComplete: () => {
                    document.getElementById('stage-intro').classList.add('hidden');
                    const stageHero = document.getElementById('stage-hero');
                    stageHero.classList.remove('hidden');
                    setTimeout(() => stageHero.classList.add('active'), 50);

                    // Letter-by-Letter Hero Title
                    animateHeroTitle();
                }
            });
        });
    }

    function animateHeroTitle() {
        const titleEl = document.getElementById('hero-animated-title');
        if (!titleEl) return;
        const text = titleEl.textContent;
        titleEl.textContent = '';
        [...text].forEach((char, i) => {
            const span = document.createElement('span');
            span.textContent = char;
            span.style.opacity = '0';
            span.style.display = 'inline-block';
            if (char === ' ') {
                span.style.width = '0.3em';
            }
            titleEl.appendChild(span);

            gsap.to(span, {
                opacity: 1,
                translateY: 0,
                delay: i * 0.03,
                duration: 0.4,
                ease: "back.out(2)"
            });
        });
    }

    // --------------------------------------------------------------------------
    // STAGE 2: INTERACTIVE CAKE & BLOW CANDLE
    // --------------------------------------------------------------------------
    const cakeContainer = document.getElementById('cake-container');
    const candleFlame = document.getElementById('candle-flame');

    if (cakeContainer) {
        cakeContainer.addEventListener('click', blowCandleOut);
    }

    function blowCandleOut() {
        if (!candleFlame || candleFlame.classList.contains('blown-out')) return;
        candleFlame.classList.add('blown-out');

        try {
            if (window.soundEngine) {
                window.soundEngine.playCandleBlow();
                setTimeout(() => window.soundEngine.playBirthdayMelody(), 500);
            }
        } catch (e) {}

        // Smoke particles
        for (let i = 0; i < 5; i++) {
            const smoke = document.createElement('div');
            smoke.className = 'smoke-particle';
            smoke.style.left = `${50 + (Math.random() - 0.5) * 12}%`;
            cakeContainer.appendChild(smoke);
            setTimeout(() => smoke.remove(), 1500);
        }

        // Fireworks & Confetti
        try {
            if (window.particleEngine) {
                for (let i = 0; i < 5; i++) {
                    setTimeout(() => window.particleEngine.launchFirework(), i * 350);
                }
                window.particleEngine.triggerConfettiBurst(220);
            }
        } catch (e) {}
    }

    // --------------------------------------------------------------------------
    // STAGE 4: SURPRISE ENVELOPES & LETTER UNFOLD
    // --------------------------------------------------------------------------
    const letterModal = document.getElementById('letter-modal');
    const closeLetterBtn = document.getElementById('close-letter-btn');
    const letterTitle = document.getElementById('letter-modal-title');
    const letterBody = document.getElementById('letter-modal-body');

    document.querySelectorAll('.envelope').forEach((env, idx) => {
        env.addEventListener('click', () => {
            const msg = appState.envelopeMessages[idx % appState.envelopeMessages.length];
            if (letterTitle && letterBody && letterModal) {
                letterTitle.textContent = msg.title;
                letterBody.textContent = msg.text;
                letterModal.classList.add('active');
            }
            try {
                if (window.soundEngine) window.soundEngine.playEnvelopeOpen();
            } catch (e) {}
        });
    });

    if (closeLetterBtn && letterModal) {
        closeLetterBtn.addEventListener('click', () => letterModal.classList.remove('active'));
    }

    // --------------------------------------------------------------------------
    // STAGE 5: BALLOON POPPING GAME
    // --------------------------------------------------------------------------
    const playground = document.getElementById('balloon-playground');
    const scoreBadge = document.getElementById('balloon-score');
    const balloonColors = ['#ff007f', '#00f3ff', '#ffd700', '#7928ca', '#ff9900'];

    function spawnBalloon() {
        if (!playground) return;
        const balloon = document.createElement('div');
        balloon.className = 'balloon';
        const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
        balloon.style.backgroundColor = color;
        balloon.style.left = `${Math.random() * 85 + 5}%`;
        balloon.style.animationDuration = `${Math.random() * 4 + 4}s`;

        balloon.addEventListener('click', (e) => {
            e.stopPropagation();
            appState.balloonScore++;
            if (scoreBadge) scoreBadge.textContent = `Pops: ${appState.balloonScore}`;
            try {
                if (window.soundEngine) window.soundEngine.playBalloonPop();
                if (window.particleEngine) window.particleEngine.explodeFirework(e.clientX, e.clientY, color);
            } catch (err) {}
            balloon.remove();
        });

        playground.appendChild(balloon);
        setTimeout(() => { if (balloon.parentNode) balloon.remove(); }, 8000);
    }
    setInterval(spawnBalloon, 1200);

    // --------------------------------------------------------------------------
    // STAGE 6: SCRATCH CARD CANVAS
    // --------------------------------------------------------------------------
    const scratchCanvas = document.getElementById('scratch-canvas');
    if (scratchCanvas) {
        const sCtx = scratchCanvas.getContext('2d');
        const sWidth = scratchCanvas.width = 340;
        const sHeight = scratchCanvas.height = 200;

        const grad = sCtx.createLinearGradient(0, 0, sWidth, sHeight);
        grad.addColorStop(0, '#ffd700');
        grad.addColorStop(0.5, '#b8860b');
        grad.addColorStop(1, '#ffb700');
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, sWidth, sHeight);

        sCtx.fillStyle = '#000';
        sCtx.font = 'bold 15px Poppins';
        sCtx.textAlign = 'center';
        sCtx.fillText('★ Scratch Here for Javeed ★', sWidth / 2, sHeight / 2);

        let isScratching = false;

        function scratch(e) {
            if (!isScratching) return;
            const rect = scratchCanvas.getBoundingClientRect();
            const x = (e.clientX || e.touches[0].clientX) - rect.left;
            const y = (e.clientY || e.touches[0].clientY) - rect.top;

            sCtx.globalCompositeOperation = 'destination-out';
            sCtx.beginPath();
            sCtx.arc(x, y, 22, 0, Math.PI * 2);
            sCtx.fill();
        }

        scratchCanvas.addEventListener('mousedown', () => isScratching = true);
        scratchCanvas.addEventListener('mouseup', () => isScratching = false);
        scratchCanvas.addEventListener('mousemove', scratch);
        scratchCanvas.addEventListener('touchstart', () => isScratching = true);
        scratchCanvas.addEventListener('touchend', () => isScratching = false);
        scratchCanvas.addEventListener('touchmove', scratch);
    }

    // --------------------------------------------------------------------------
    // STAGE 7: BROTHER QUIZ FOR JAVEED
    // --------------------------------------------------------------------------
    const quizQuestions = [
        { q: "Who is turning 17 today and is the ultimate legend?", options: ["JAVEED (100%)", "Definitely Javeed", "No Doubt, Javeed!"], correct: 0 },
        { q: "What is Javeed's superpower?", options: ["Unlimited Cleverness", "Making Everyone Smile", "Mastering Everything"], correct: 1 },
        { q: "What makes Javeed an incredible brother?", options: ["His Gold Heart", "His Loyalty & Humor", "All of the Above!"], correct: 2 }
    ];
    let currentQ = 0;

    const quizQEl = document.getElementById('quiz-question-text');
    const quizOptsEl = document.getElementById('quiz-options-container');

    function renderQuiz() {
        if (!quizQEl || !quizOptsEl) return;
        const qData = quizQuestions[currentQ];
        quizQEl.textContent = `Q${currentQ + 1}: ${qData.q}`;
        quizOptsEl.innerHTML = '';

        qData.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-opt-btn';
            btn.textContent = opt;
            btn.addEventListener('click', () => {
                btn.classList.add('correct');
                try {
                    if (window.soundEngine) window.soundEngine.playVictory();
                    if (window.particleEngine) window.particleEngine.triggerConfettiBurst(80);
                } catch (e) {}

                setTimeout(() => {
                    currentQ = (currentQ + 1) % quizQuestions.length;
                    renderQuiz();
                }, 1000);
            });
            quizOptsEl.appendChild(btn);
        });
    }
    renderQuiz();

    // --------------------------------------------------------------------------
    // STAGE 9: FINAL TREASURE CHEST SURPRISE FOR JAVEED
    // --------------------------------------------------------------------------
    const treasureChest = document.getElementById('treasure-chest');
    const finalQuoteCard = document.getElementById('final-quote-card');

    if (treasureChest) {
        treasureChest.addEventListener('click', () => {
            treasureChest.classList.add('open');
            try {
                if (window.soundEngine) window.soundEngine.playCoinSound();
                if (window.particleEngine) {
                    window.particleEngine.triggerCoinShower(60);
                    window.particleEngine.launchFirework(window.innerWidth / 2, window.innerHeight / 3);
                }
            } catch (e) {}

            setTimeout(() => {
                if (finalQuoteCard) finalQuoteCard.classList.add('active');
                if (window.particleEngine) {
                    window.particleEngine.spawnSkyLanterns(35);
                }
            }, 800);
        });
    }

    // --------------------------------------------------------------------------
    // EASTER EGG (Click Crown 5 times)
    // --------------------------------------------------------------------------
    const logoBadge = document.getElementById('brand-logo');
    if (logoBadge) {
        logoBadge.addEventListener('click', () => {
            appState.easterEggClicks++;
            if (appState.easterEggClicks >= 5) {
                appState.easterEggClicks = 0;
                alert("🎉 SECRET DISCO PARTY FOR JAVEED UNLOCKED! 🎉");
                try {
                    if (window.particleEngine) {
                        for (let i = 0; i < 10; i++) {
                            setTimeout(() => window.particleEngine.launchFirework(), i * 200);
                        }
                        window.particleEngine.triggerConfettiBurst(300);
                    }
                } catch (e) {}
            }
        });
    }
});
