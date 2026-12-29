  // ==========================================
  // MOTOR CENTRAL LH44 (Car em js/car.js | SaveManager em js/save.js)
  // ==========================================
  class LH44RacingGame {
    constructor() {
      window.game = this;
      window.gameInstance = this;
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.audio = new AudioManager();
      this.input = new InputManager(
        () => {
          if (this.audio) {
            const isMenuState = (this.state === 'MENU' || this.state === 'ONLINE_LOBBY' || this.state === 'MODE_SELECT' || this.state === 'DIFFICULTY_SELECT' || this.state === 'TRACK_SELECT' || this.state === 'CUSTOM_SCHEDULE_SELECT' || this.state === 'CAR_SELECT' || this.state === 'COLOR_SELECT' || this.state === 'NAME_INPUT' || this.state === 'SEASON_UPGRADES');
            this.audio.unlockAudio(isMenuState);
          }
        },
        () => this.syncCanvasResolution()
      );
      this.input.game = this;
      this.particlePool = new ParticlePool(180);

      this.state = 'MENU';
      this.titleMenuIndex = 0;
      this.trackIndex = this.getMenuBgTrackIndex();
      this.track = null;
      this.selectedCarIndex = 0;
      this.colorIndex = 1;
      this.playerName = 'JOGADOR';
      this.envCond = 'DIA';
      this.chosenEnvCond = null;
      this.dynamicPhases = [];
      this.envTime = 0;
      this.envCur = null;
      this.envFrom = null;
      this.envBlend = 1;
      this.skyScroll = 0;
      this.setupGroup = 0;
      this.setupCooldown = 0;
      this.songIndex = 0;
      this.nameInput = document.getElementById('player-name-input');
      if (this.nameInput) {
        this.nameInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            this.confirmName();
          }
        });
      }
      this.nameWrapper = document.getElementById('player-name-wrapper');
      if (this.nameInput) {
        try {
          const savedName = localStorage.getItem('lh44_player_name');
          if (savedName) this.nameInput.value = savedName;
        } catch (_) {}
      }
      this.menuCameraZ = 0;

      // ==========================================
      // SISTEMA DE SAVE, PAUSA & RESUME COUNTDOWN
      // ==========================================
      this.activeSaveSlot = 1;
      this.slotSelectMode = 'CONTINUE'; // 'NEW' ou 'CONTINUE'
      this.selectedSlotIndex = 0;       // 0, 1, 2 para Slots 1, 2, 3
      this.slotDeleteConfirm = null;    // slot aguardando exclusão
      this.slotOverwriteConfirm = null; // slot aguardando substituição
      this.mainMenuSelection = 0;       // 0: INICIAR, 1: CONTINUAR
      this.pauseMenuIndex = 0;          // 0: CONTINUAR, 1: REINICIAR, 2: CONFIG, 3: SAIR
      this.pauseDialog = null;          // null, 'CONFIRM_RESTART', 'CONFIRM_EXIT'
      this.pauseDialogIndex = 0;        // opção selecionada no diálogo
      this.resumeCountdown = 0;         // Timer regressivo 3.0s
      this.lastResumeInt = 4;

      // Vinculação dos botões de áudio do menu de configurações
      const musicBtn = document.getElementById('music-toggle-btn');
      const sfxBtn = document.getElementById('sfx-toggle-btn');
      const syncAudioUI = () => {
        if (musicBtn && this.audio) {
          const mOn = this.audio.musicEnabled;
          musicBtn.textContent = mOn ? '🎵 MÚSICA: LIGADA' : '🔇 MÚSICA: DESLIGADA';
          musicBtn.classList.toggle('off', !mOn);
        }
        if (sfxBtn && this.audio) {
          const sOn = this.audio.enabled;
          sfxBtn.textContent = sOn ? '🔊 EFEITOS: LIGADOS' : '🔇 EFEITOS: DESLIGADOS';
          sfxBtn.classList.toggle('off', !sOn);
        }
      };
      if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.audio) {
            this.audio.toggleMusic();
            syncAudioUI();
          }
        });
      }
      if (sfxBtn) {
        sfxBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.audio) {
            this.audio.enabled = !this.audio.enabled;
            if (!this.audio.enabled) this.audio.silenceEffects();
            else this.audio.playBeep(440, 0.08);
            syncAudioUI();
          }
        });
      }
      syncAudioUI();

      this.pauseBtn = document.getElementById('pause-btn');
      this.topUtilityBar = document.getElementById('top-utility-bar');
      this.player = null;
      this.cars = [];

      this.championshipPoints = new Array(TOTAL_RACERS).fill(0);
      this.lastRacePositions = [];
      this.seasonBots = [];
      this.diffMode = 'NORMAL';
      this.selectedDiffIndex = 0;
      this.lastLapAlertTimer = 0;
      this.isLastLapBanner = false;
      this.menuFadeAlpha = 0;
      this.menuFadeState = 'idle';
      this.menuFadeTargetState = null;
      this.menuFadeOnMid = null;
      this.menuFadeDuration = 0.22;
      this.endingTimer = 0;
      this.endingRank = 1;
      this.endingFireworks = [];
      this.confetti = [];
      this.showFPS = false;
      try { this.showFPS = (localStorage.getItem('lh44_show_fps') === 'true'); } catch (_) {}
      this.fps = 60;
      this.fpsFrames = 0;
      this.fpsLastTime = performance.now();
      this.lastRenderTime = performance.now();

      // Limite de FPS: 60 FPS cravados vs Aberto (taxa nativa da tela como 120Hz)
      this.fpsLimit = 60;
      try {
        const savedLimit = localStorage.getItem('lh44_fps_limit');
        if (savedLimit === 'open') {
          this.fpsLimit = 0;
        } else if (savedLimit === '60') {
          this.fpsLimit = 60;
        } else {
          this.fpsLimit = 60;
        }
      } catch (_) {}

      const attachSafeTap = (btn, action) => {
        let startX = 0, startY = 0, moved = false, tapped = false;
        btn.addEventListener('touchstart', (e) => {
          if (!e.touches[0]) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          moved = false;
          tapped = false;
        }, { passive: true });
        btn.addEventListener('touchmove', (e) => {
          if (!e.touches[0]) return;
          if (Math.abs(e.touches[0].clientX - startX) > 8 || Math.abs(e.touches[0].clientY - startY) > 8) {
            moved = true;
          }
        }, { passive: true });
        btn.addEventListener('touchend', (e) => {
          if (!moved) {
            tapped = true;
            action(e);
          }
        }, { passive: false });
        btn.addEventListener('click', (e) => {
          if (tapped) { tapped = false; return; }
          action(e);
        });
      };

      const fpsLimitBtn = document.getElementById('fps-limit-btn');
      if (fpsLimitBtn) {
        const updateFpsLimitBtn = () => {
          fpsLimitBtn.textContent = (this.fpsLimit === 60) ? 'TRAVA: 60 FPS' : 'TRAVA: ABERTO';
          fpsLimitBtn.style.color = (this.fpsLimit === 60) ? '#00E5FF' : '#FFD700';
          fpsLimitBtn.style.borderColor = (this.fpsLimit === 60) ? '#00B4D8' : '#FFA000';
        };
        updateFpsLimitBtn();
        const toggleFpsLimit = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          this.fpsLimit = (this.fpsLimit === 60) ? 0 : 60;
          try { localStorage.setItem('lh44_fps_limit', this.fpsLimit === 60 ? '60' : 'open'); } catch (_) {}
          updateFpsLimitBtn();
          fpsLimitBtn.blur();
        };
        attachSafeTap(fpsLimitBtn, toggleFpsLimit);
      }

      // Sincronização Vertical (VSync)
      this.vsyncEnabled = true;
      try {
        const savedVsync = localStorage.getItem('lh44_vsync');
        if (savedVsync === 'false') this.vsyncEnabled = false;
      } catch (_) {}

      const vsyncBtn = document.getElementById('vsync-btn');
      if (vsyncBtn) {
        const updateVsyncBtn = () => {
          vsyncBtn.textContent = this.vsyncEnabled ? 'VSYNC: LIGADO' : 'VSYNC: DESLIGADO';
          vsyncBtn.style.color = this.vsyncEnabled ? '#69F0AE' : '#FF5252';
          vsyncBtn.style.borderColor = this.vsyncEnabled ? '#00E676' : '#D32F2F';
        };
        updateVsyncBtn();
        const toggleVsync = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          this.vsyncEnabled = !this.vsyncEnabled;
          try { localStorage.setItem('lh44_vsync', this.vsyncEnabled ? 'true' : 'false'); } catch (_) {}
          updateVsyncBtn();
          vsyncBtn.blur();
        };
        attachSafeTap(vsyncBtn, toggleVsync);
      }

      const fpsBtn = document.getElementById('fps-toggle-btn');
      if (fpsBtn) {
        const updateFpsBtn = () => {
          fpsBtn.textContent = this.showFPS ? 'HUD FPS: ON' : 'HUD FPS: OFF';
          fpsBtn.style.color = this.showFPS ? '#69F0AE' : '#90A4AE';
          fpsBtn.style.borderColor = this.showFPS ? '#00E676' : '#546E7A';
        };
        updateFpsBtn();
        const toggleFps = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          this.showFPS = !this.showFPS;
          try { localStorage.setItem('lh44_show_fps', this.showFPS ? 'true' : 'false'); } catch (_) {}
          updateFpsBtn();
          fpsBtn.blur();
        };
        attachSafeTap(fpsBtn, toggleFps);
      }

      // Seletor de Qualidade Gráfica / Resolução Interna (LEVE / PADRÃO / ULTRA)
      this.renderQuality = 'NORMAL';
      try {
        const savedQuality = localStorage.getItem('lh44_render_quality');
        if (savedQuality === 'LOW' || savedQuality === 'NORMAL' || savedQuality === 'HIGH') {
          this.renderQuality = savedQuality;
        }
      } catch (_) {}
      const applyRenderQuality = () => {
        if (this.renderQuality === 'LOW') RENDER_SCALE = 1.3;
        else if (this.renderQuality === 'HIGH') RENDER_SCALE = 3.0;
        else RENDER_SCALE = IS_MOBILE_CLIENT ? 1.8 : 2.5;
        this.syncCanvasResolution();
      };
      applyRenderQuality();

      const qualityBtn = document.getElementById('quality-btn');
      if (qualityBtn) {
        const updateQualityBtn = () => {
          const labels = { LOW: 'QUALIDADE: LEVE (1.3x)', NORMAL: 'QUALIDADE: PADRÃO', HIGH: 'QUALIDADE: ULTRA (3.0x)' };
          const colors = { LOW: '#FFD700', NORMAL: '#00E5FF', HIGH: '#69F0AE' };
          const borders = { LOW: '#F59E0B', NORMAL: '#00B4D8', HIGH: '#00E676' };
          qualityBtn.textContent = labels[this.renderQuality] || labels.NORMAL;
          qualityBtn.style.color = colors[this.renderQuality] || colors.NORMAL;
          qualityBtn.style.borderColor = borders[this.renderQuality] || borders.NORMAL;
        };
        updateQualityBtn();
        const toggleQuality = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          const order = ['NORMAL', 'HIGH', 'LOW'];
          const nextIdx = (order.indexOf(this.renderQuality) + 1) % order.length;
          this.renderQuality = order[nextIdx];
          try { localStorage.setItem('lh44_render_quality', this.renderQuality); } catch (_) {}
          applyRenderQuality();
          updateQualityBtn();
          qualityBtn.blur();
        };
        attachSafeTap(qualityBtn, toggleQuality);
      }

      // Seletor de Arquibancadas (todas as pistas, exceto a pista Teste que sempre mantém)
      this.grandstandsEnabled = true;
      try {
        const savedGrandstands = localStorage.getItem('lh44_grandstands');
        if (savedGrandstands === '0') this.grandstandsEnabled = false;
      } catch (_) {}
      const grandstandsBtn = document.getElementById('grandstands-btn');
      if (grandstandsBtn) {
        const updateGrandstandsBtn = () => {
          grandstandsBtn.textContent = this.grandstandsEnabled ? 'ARQUIBANCADAS: LIGADAS' : 'ARQUIBANCADAS: DESLIGADAS';
          grandstandsBtn.style.color = this.grandstandsEnabled ? '#00E5FF' : '#FFD700';
          grandstandsBtn.style.borderColor = this.grandstandsEnabled ? '#00B4D8' : '#F59E0B';
        };
        updateGrandstandsBtn();
        const toggleGrandstands = (e) => {
          if (e && e.stopPropagation) e.stopPropagation();
          this.grandstandsEnabled = !this.grandstandsEnabled;
          try { localStorage.setItem('lh44_grandstands', this.grandstandsEnabled ? '1' : '0'); } catch (_) {}
          updateGrandstandsBtn();
          grandstandsBtn.blur();
        };
        attachSafeTap(grandstandsBtn, toggleGrandstands);
      }
      this.fixedStep = 1 / 60;
      this.accumulator = 0;
      this.initSeasonRoster();

      this.gameMode = 'CHAMPIONSHIP'; // 'CHAMPIONSHIP' ou 'QUICK_RACE'
      this.netplay = (typeof NetplayManager !== 'undefined') ? new NetplayManager() : null;
      this.isOnlineRace = false;
      this.remoteCar = null;
      this.onlineSubMode = 'CHOICE';
      this.onlineRaceSeq = 0;
      this.customChampionship = false;
      this.quickKnockout = false;
      this.pitProgress = 0;
      this.champSubMode = 'OFFICIAL'; // OFFICIAL, CUSTOM, COPA_NE, COPA_SUL, COPA_SE, COPA_NCO
      this.colorConfirmReady = false;
      this.dynamicWeather = '';
      this.dynamicWeatherTriggered = false;
      this.stageObjective = null;
      this.seasonRivalIndex = -1;
      this.rivalBeaten = false;
      this.overtakesCount = 0;
      this.maxSpeedReached = 0;
      this.pitStopsCount = 0;
      this.slipstreamTime = 0;
      this.prevPlayerRank = 20;
      this.lastObjectiveBonus = 0;
      this.lastRivalBonus = 0;
      this.customSchedule = [];
      this.customCursorIndex = 0;
      this.customScheduleWarnTimer = 0;
      this.selectedModeIndex = 0;     // 0: Campeonato F1, 1: Corrida Rápida
      this.selectedQuickTrackIndex = 0; // 0: Brasil GP, 1: Serra, 2: Noite
      this.seasonSchedule = [];
      this.seasonStage = 0;

      this.countdown = 3.6;
      this.onlineWaitGoTimer = 0;
      this.startLightsStage = 0;
      this.greenLightsTimer = 0;

      this.raceTimer = 0;
      this.currentLapTime = 0;
      this.bestLapTime = 0;
      this.lastLapTime = 0;

      this.cameraRoll = 0;
      this.horizonPitchOffset = 0;
      this.shake = 0;
      this.smoothCurveScreenX = 0;
      this.smoothRoadY = INTERNAL_HEIGHT - 12;

      this.finishingRace = false;
      this.finishTimer = 0;
      this.finishDuration = 3.0;
      this.finishCamOriginZ = 0;
      this.finishCameraX = 0;
      this.finishCameraY = 0;
      this.finishFadeAlpha = 0;

      this.lapBannerTimer = 0;
      this.lapBannerText = '';
      this.f1LeaderboardToggled = false;
      this.isQualifying = false;
      this.qualifiedGridPos = 0;
      this.qualifiedLapTime = 0;
      this.mirrorTrack = false;
      this.newlyUnlockedAchievements = [];
      this.currentCameraDepth = CAMERA_DEPTH;

      this.syncCanvasResolution();
      CarArt.warmUp(CAR_MODELS);

      this.lastTime = performance.now();
      this.boundGameLoop = this.gameLoop.bind(this);

      this.loadTrack(this.trackIndex);
      this.updateEnv(0.016);

      // O desbloqueio e autoplay da música tema são gerenciados centralmente em js/main.js
      this.scheduleNextFrame();
    }

    getMenuBgTrackIndex() {
      const idx = TRACK_DEFINITIONS.findIndex(t => t && t.id === 'teste');
      return idx !== -1 ? idx : 0;
    }

    vibrate(pattern) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch (_) {}
    }

    pauseGame() {
      // Se a corrida já acabou ou está na sequência de bandeirada, não pausa
      if (this.finishingRace || (this.player && this.player.finished)) {
        return;
      }
      if (this.state === 'RACING' || this.state === 'RESUME_COUNTDOWN') {
        this.state = 'PAUSED';
        this.pauseMenuIndex = 0;
        this.pauseDialog = null;
        this.pauseDialogIndex = 0;
        if (this.audio) {
          this.audio.silenceEffects();
          this.audio.playBeep(300, 0.1);
        }
      }
    }

    triggerResumeCountdown() {
      if (this.state === 'PAUSED') {
        // Se a corrida já acabou ou está no pós-bandeirada, volta direto sem contagem regressiva
        if (this.finishingRace || (this.player && this.player.finished)) {
          this.state = 'RACING';
          this.pauseDialog = null;
          return;
        }
        this.state = 'RESUME_COUNTDOWN';
        this.resumeCountdown = 3.0;
        this.lastResumeInt = 4;
        this.pauseDialog = null;
        if (this.audio) {
          this.audio.silenceEffects();
          this.audio.playCountdownBeep(false);
        }
      }
    }

    handlePauseStartKey() {
      if (this.state === 'RACING') {
        this.pauseGame();
      } else if (this.state === 'PAUSED') {
        if (this.pauseDialog) {
          this.pauseDialog = null;
        } else {
          this.triggerResumeCountdown();
        }
      } else if (this.state === 'RESUME_COUNTDOWN') {
        this.pauseGame();
      }
    }

    handlePauseBackKey() {
      if (this.state === 'PAUSED') {
        if (this.pauseDialog) {
          this.pauseDialog = null;
          this.audio.playBeep(330, 0.06);
        } else {
          this.triggerResumeCountdown();
        }
      }
    }

    executePauseMenuAction(idx) {
      if (idx === 0) {
        this.triggerResumeCountdown();
      } else if (idx === 1) {
        this.pauseDialog = 'CONFIRM_RESTART';
        this.pauseDialogIndex = 0;
        this.audio.playBeep(440, 0.08);
      } else if (idx === 2) {
        const gearBtn = document.getElementById('gear-btn');
        if (gearBtn) gearBtn.click();
      } else if (idx === 3) {
        this.pauseDialog = 'CONFIRM_EXIT';
        this.pauseDialogIndex = 0;
        this.audio.playBeep(440, 0.08);
      }
    }

    executePauseDialogAction(dialog, actionIdx) {
      if (dialog === 'CONFIRM_RESTART') {
        if (actionIdx === 0) {
          this.pauseDialog = null;
          if (this.audio) this.audio.playBeep(523, 0.12);
          if (this.isOnlineRace && this.netplay && this.netplay.connected) {
            const nextSeq = ((this.netplay.meta && this.netplay.meta.raceSeq) || 0) + 1;
            if (this.netplay.meta) {
              this.netplay.meta.status = 'RACING';
              this.netplay.meta.raceSeq = nextSeq;
            }
            this.netplay.updateMeta({ status: 'RACING', raceSeq: nextSeq });
            this.startOnlineRace();
            return;
          }
          this.loadTrack(this.trackIndex);
          this.startRaceCountdown();
        } else {
          this.pauseDialog = null;
          if (this.audio) this.audio.playBeep(330, 0.06);
        }
      } else if (dialog === 'CONFIRM_EXIT') {
        if (this.gameMode === 'CHAMPIONSHIP') {
          if (actionIdx === 0) {
            // SALVAR E SAIR
            this.saveCurrentChampionship();
            this.pauseDialog = null;
            if (this.audio) {
              this.audio.musicPlaying = false;
              this.audio.silenceEffects();
              this.audio.stopRaceEffects();
              this.audio.playTitleMusic();
            }
            this.loadTrack(this.getMenuBgTrackIndex());
            this.menuCameraZ = 0;
            this.state = 'MENU';
            this.menuFadeAlpha = 0;
            this.menuFadeState = 'idle';
            if (this.input) this.input.clearPulses();
          } else if (actionIdx === 1) {
            // SAIR SEM SALVAR
            this.pauseDialog = null;
            if (this.audio) {
              this.audio.musicPlaying = false;
              this.audio.silenceEffects();
              this.audio.stopRaceEffects();
              this.audio.playTitleMusic();
            }
            this.loadTrack(this.getMenuBgTrackIndex());
            this.menuCameraZ = 0;
            this.state = 'MENU';
            this.menuFadeAlpha = 0;
            this.menuFadeState = 'idle';
            if (this.input) this.input.clearPulses();
          } else {
            // CANCELAR
            this.pauseDialog = null;
            if (this.audio) this.audio.playBeep(330, 0.06);
          }
        } else {
          if (actionIdx === 0) {
            // SAIR (MODO RÁPIDO)
            this.pauseDialog = null;
            if (this.audio) {
              this.audio.musicPlaying = false;
              this.audio.silenceEffects();
              this.audio.stopRaceEffects();
              this.audio.playTitleMusic();
            }
            this.loadTrack(this.getMenuBgTrackIndex());
            this.menuCameraZ = 0;
            this.state = 'MENU';
            this.menuFadeAlpha = 0;
            this.menuFadeState = 'idle';
            if (this.input) this.input.clearPulses();
          } else {
            this.pauseDialog = null;
            if (this.audio) this.audio.playBeep(330, 0.06);
          }
        }
      }
    }

    serializeSeasonBots() {
      if (!this.seasonBots || this.seasonBots.length === 0) return [];
      return this.seasonBots.map(b => {
        let mIdx = CAR_MODELS.findIndex(m => m.id === (b.model ? b.model.id : '') || m.name === (b.model ? b.model.name : ''));
        if (mIdx < 0) mIdx = 0;
        return {
          driverName: b.driverName,
          driverCode: b.driverCode,
          modelIndex: mIdx,
          bodyColor: b.bodyColor,
          baseAiSkill: b.baseAiSkill,
          aiPersonality: b.aiPersonality
        };
      });
    }

    deserializeSeasonBots(savedBots) {
      if (!savedBots || !Array.isArray(savedBots) || savedBots.length < 19) return false;
      this.seasonBots = savedBots.map(sb => {
        const model = CAR_MODELS[sb.modelIndex] || CAR_MODELS[0];
        return {
          driverName: sb.driverName,
          driverCode: sb.driverCode,
          model: model,
          bodyColor: sb.bodyColor,
          baseAiSkill: sb.baseAiSkill,
          aiPersonality: sb.aiPersonality || 'TECHNICAL'
        };
      });
      return true;
    }

    computeNextGridOrder() {
      if (!this.seasonBots || this.seasonBots.length < 19) return;
      // REGRA DE GRID:
      // O Jogador é SEMPRE mantido em P20 (último colocado, lado direito da pista, desafio arcade clássico).
      // A ordenação de P1 a P19 considera ESTRITAMENTE os 19 bots rivais entre si:
      // O bot líder (com mais pontos no campeonato entre os bots) larga na Pole (P1).
      // Os demais seguem em ordem decrescente até o 19º bot em P19 (ao lado do jogador).
      // Mesmo que o jogador lidere o campeonato, o jogador NUNCA larga em P1, mantendo P20 fixo.
      const botIndices = Array.from({ length: 19 }, (_, i) => i);
      botIndices.sort((a, b) => {
        const ptsA = (this.championshipPoints && this.championshipPoints[a + 1] !== undefined) ? this.championshipPoints[a + 1] : 0;
        const ptsB = (this.championshipPoints && this.championshipPoints[b + 1] !== undefined) ? this.championshipPoints[b + 1] : 0;
        if (ptsB !== ptsA) return ptsB - ptsA;
        return a - b;
      });
      this.seasonGridOrder = botIndices;
    }

    getRoadWidth() {
      return ROAD_WIDTH;
    }

    areGrandstandsEnabled(def = null) {
      const trackDef = def || (typeof TRACK_DEFINITIONS !== 'undefined' ? TRACK_DEFINITIONS[this.trackIndex] : null);
      if (trackDef && trackDef.isTestTrack) return true;
      return this.grandstandsEnabled !== false;
    }

    saveCurrentChampionship() {
      if (this.gameMode !== 'CHAMPIONSHIP') return false;
      const slotNum = this.activeSaveSlot || 1;
      let pRank = 1;
      let pPoints = 0;
      if (this.championshipPoints && this.cars && this.cars.length > 0) {
        const overall = this.cars.map(c => ({
          car: c,
          points: this.championshipPoints[c.id] || 0
        })).sort((a, b) => b.points - a.points);
        const idx = overall.findIndex(o => o.car.isPlayer);
        pRank = idx >= 0 ? (idx + 1) : 1;
        pPoints = this.championshipPoints[this.player ? this.player.id : 0] || 0;
      }

      const serializedBots = this.serializeSeasonBots();
      const gridOrder = (this.seasonGridOrder && this.seasonGridOrder.length === 19)
        ? [...this.seasonGridOrder]
        : Array.from({ length: 19 }, (_, i) => i);

      const data = {
        playerName: this.playerName || 'JOGADOR',
        gameMode: this.gameMode,
        isCustomChampionship: !!this.customChampionship,
        difficulty: this.diffMode,
        selectedCarIndex: this.selectedCarIndex,
        colorIndex: this.colorIndex,
        chosenEnvCond: this.chosenEnvCond || this.envCond || 'DIA',
        seasonStage: this.seasonStage,
        seasonSchedule: this.seasonSchedule,
        championshipPoints: this.championshipPoints,
        lastTrackIndex: this.trackIndex,
        nextTrackIndex: (this.seasonSchedule && this.seasonSchedule[this.seasonStage]) !== undefined ? this.seasonSchedule[this.seasonStage] : this.trackIndex,
        playerRank: pRank,
        totalPoints: pPoints,
        seasonBots: serializedBots,
        seasonGridOrder: gridOrder,
        playerCredits: this.playerCredits || 0,
        playerUpgrades: this.playerUpgrades ? { ...this.playerUpgrades } : { engine: 0, tires: 0, turbo: 0 }
      };
      return SaveManager.saveSlot(slotNum, data);
    }

    loadFromSave(slotData) {
      if (!slotData) return;
      this.activeSaveSlot = slotData.slotNum || 1;
      this.playerName = slotData.playerName || 'JOGADOR';
      this.selectedCarIndex = slotData.selectedCarIndex || 0;
      this.colorIndex = slotData.colorIndex !== undefined ? slotData.colorIndex : 1;
      this.gameMode = slotData.gameMode || 'CHAMPIONSHIP';
      this.diffMode = slotData.difficulty || 'NORMAL';
      this.seasonStage = slotData.seasonStage !== undefined ? slotData.seasonStage : 0;
      this.seasonSchedule = (slotData.seasonSchedule && slotData.seasonSchedule.length > 0)
        ? [...slotData.seasonSchedule]
        : this.getChampionshipSchedule();
      this.customChampionship = (slotData.isCustomChampionship !== undefined)
        ? !!slotData.isCustomChampionship
        : (this.seasonSchedule.length < TRACK_DEFINITIONS.length);
      this.championshipPoints = (slotData.championshipPoints && slotData.championshipPoints.length > 0)
        ? [...slotData.championshipPoints]
        : new Array(TOTAL_RACERS).fill(0);

      // Restaurar exatamente os 19 bots da temporada salva
      if (slotData.seasonBots && Array.isArray(slotData.seasonBots) && slotData.seasonBots.length >= 19) {
        this.deserializeSeasonBots(slotData.seasonBots);
      } else if (!this.seasonBots || this.seasonBots.length < 19) {
        this.initSeasonRoster(this.selectedCarIndex);
      }

      // Restaurar a ordem exata do grid salva
      if (slotData.seasonGridOrder && Array.isArray(slotData.seasonGridOrder) && slotData.seasonGridOrder.length === 19) {
        this.seasonGridOrder = [...slotData.seasonGridOrder];
      } else {
        this.seasonGridOrder = Array.from({ length: 19 }, (_, i) => i);
      }

      this.playerCredits = slotData.playerCredits !== undefined ? slotData.playerCredits : 0;
      this.playerUpgrades = slotData.playerUpgrades ? { ...slotData.playerUpgrades } : { engine: 0, tires: 0, turbo: 0 };
      this.chosenEnvCond = slotData.chosenEnvCond || 'DIA';
      this.envCond = this.chosenEnvCond;
      if (this.envCond === 'DINAMICO') {
        this.initDynamicWeather();
      } else {
        this.envCur = null;
        this.envFrom = null;
        this.envBlend = 1;
        this.envKey = '';
      }
      this.updateEnv(0.016);

      this.trackIndex = this.seasonSchedule[this.seasonStage] || 0;
      this.loadTrack(this.trackIndex);
      this.fadeTransition('RACE_SETUP');
    }

    confirmName() {
      if (this.state !== 'NAME_INPUT') return;
      if (this.nameInput) {
        const val = this.nameInput.value.trim().toUpperCase();
        this.playerName = val || 'JOGADOR';
        try { localStorage.setItem('lh44_player_name', this.playerName); } catch (_) {}
        this.nameInput.blur();
      }
      if (this.nameWrapper) this.nameWrapper.classList.remove('show');
      this.audio.playBeep(523, 0.12);
      if (this.gameMode === 'CHAMPIONSHIP' && (this.seasonStage === 0 || !this.seasonBots || this.seasonBots.length < 19)) {
        this.initSeasonRoster(this.selectedCarIndex);
      }
      this.fadeTransition('RACE_SETUP');
      this.setupCooldown = 0.55;
      this.setupGroup = 0;
      this.audio.stopTitleMusic();
      this.audio.musicPlaying = true;
      if (this.audio && typeof this.audio.setSong === 'function') {
        this.audio.setSong(this.songIndex);
      }
      if (this.input) {
        this.input.lastCanvasClick = null;
        this.input.enter = false;
        this.input.justPressedEnter = false;
        this.input.clearPulses();
      }
    }

    get songIndex() {
      return (this.audio && typeof this.audio.songIndex === 'number') ? this.audio.songIndex : 0;
    }
    set songIndex(idx) {
      if (this.audio && typeof this.audio.setSong === 'function') {
        this.audio.setSong(idx);
      }
    }

    // Ajusta dinamicamente a resolução interna em Alta Definição (RENDER_SCALE = 3x -> 1152x648+)
    // mantendo as coordenadas lógicas intactas e leves para Intel HD Graphics e Mobile!
    syncCanvasResolution() {
      if (!this.canvas) return;
      const vp = document.getElementById('viewport');
      let targetW = REF_WIDTH;
      if (vp) {
        const w = vp.clientWidth || window.innerWidth;
        const h = vp.clientHeight || window.innerHeight;
        if (w > 0 && h > 0) {
          const aspect = w / h;
          targetW = Math.max(REF_WIDTH, Math.min(540, Math.round(INTERNAL_HEIGHT * aspect)));
        }
      }
      const backingW = Math.round(targetW * RENDER_SCALE);
      const backingH = Math.round(INTERNAL_HEIGHT * RENDER_SCALE);
      if (INTERNAL_WIDTH !== targetW || this.canvas.width !== backingW || this.canvas.height !== backingH) {
        INTERNAL_WIDTH = targetW;
        this.canvas.width = backingW;
        this.canvas.height = backingH;
      }
    }

    initSeasonRoster(playerModelIndex = -1) {
      this.seasonBots = [];
      const chosenIndex = (playerModelIndex >= 0) ? playerModelIndex : this.selectedCarIndex;
      const availableModels = CAR_MODELS.filter((_, idx) => idx !== chosenIndex);
      for (let i = availableModels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [availableModels[i], availableModels[j]] = [availableModels[j], availableModels[i]];
      }
      const DRIVER_TRAITS = {
        SEN: 'AGGRESSIVE',
        VER: 'AGGRESSIVE',
        ALO: 'AGGRESSIVE',
        MON: 'AGGRESSIVE',
        SAT: 'AGGRESSIVE',
        RUS: 'AGGRESSIVE',
        HAM: 'TECHNICAL',
        SCH: 'TECHNICAL',
        RAI: 'TECHNICAL',
        FIT: 'TECHNICAL',
        BUT: 'TECHNICAL',
        VET: 'TECHNICAL',
        SAI: 'TECHNICAL',
        BAR: 'PRESSURE_PRONE',
        BOT: 'PRESSURE_PRONE',
        NOR: 'PRESSURE_PRONE',
        KUB: 'PRESSURE_PRONE',
        ANT: 'PRESSURE_PRONE',
        BOR: 'PRESSURE_PRONE'
      };
      const shuffledColors = CAR_COLORS.slice();
      for (let i = shuffledColors.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledColors[i], shuffledColors[j]] = [shuffledColors[j], shuffledColors[i]];
      }
      const personalities = ['AGGRESSIVE', 'TECHNICAL', 'PRESSURE_PRONE'];
      for (let i = 0; i < F1_DRIVERS.length && i < 19; i++) {
        const drv = F1_DRIVERS[i];
        const assignedModel = availableModels[i % availableModels.length] || CAR_MODELS[0];
        const randColor = shuffledColors[i % shuffledColors.length].hex;
        const baseSkill = 0.98 - (i * 0.007) + (Math.random() - 0.5) * 0.035;
        const pers = DRIVER_TRAITS[drv.code] || personalities[i % 3];
        this.seasonBots.push({
          driverName: drv.name,
          driverCode: drv.code,
          model: assignedModel,
          bodyColor: randColor,
          baseAiSkill: baseSkill,
          aiPersonality: pers
        });
      }
      // Ordem inicial do grid da temporada (P1 ao P19 ordenados por habilidade do piloto)
      this.seasonGridOrder = Array.from({ length: 19 }, (_, i) => i);
    }

    getTrophies() {
      try {
        const raw = localStorage.getItem('lh44_trophies_v1');
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    }

    saveTrophyEntry(entry) {
      try {
        const list = this.getTrophies();
        list.unshift(entry);
        localStorage.setItem('lh44_trophies_v1', JSON.stringify(list.slice(0, 12)));
      } catch (_) {}
    }

    getChampionshipSchedule() {
      if (this.champSubMode && this.champSubMode.startsWith('COPA_') && typeof REGIONAL_CUPS !== 'undefined') {
        const cup = REGIONAL_CUPS.find(c => c.id === this.champSubMode);
        if (cup && cup.codes) {
          const indices = [];
          let spIdx = -1;
          for (let i = 0; i < TRACK_DEFINITIONS.length; i++) {
            const st = TRACK_DEFINITIONS[i].stateCode;
            if (cup.codes.includes(st)) {
              if (st === 'SP') spIdx = i;
              else indices.push(i);
            }
          }
          if (spIdx !== -1) indices.push(spIdx);
          if (indices.length > 0) return indices;
        }
      }
      // Retorna todos os índices de pistas do jogo, garantindo que São Paulo (SP) seja a grande final (última etapa)
      const spIndex = TRACK_DEFINITIONS.findIndex(t => t.id === 'sao_paulo' || t.stateCode === 'SP');
      const schedule = [];
      for (let i = 0; i < TRACK_DEFINITIONS.length; i++) {
        if (i !== spIndex && !TRACK_DEFINITIONS[i].isTestTrack) schedule.push(i);
      }
      if (spIndex !== -1) {
        schedule.push(spIndex);
      }
      return schedule;
    }

    getChampionshipPrizeMultiplier() {
      const total = TRACK_DEFINITIONS.filter(t => t && !t.isTestTrack).length;
      const stages = (this.seasonSchedule && this.seasonSchedule.length > 0) ? this.seasonSchedule.length : total;
      if (stages >= total) return 1;
      return Math.min(3, Math.max(1, +(Math.sqrt(total / stages)).toFixed(2)));
    }

    startNewChampionshipInSlot(slotNum) {
      this.activeSaveSlot = slotNum;
      this.seasonStage = 0;
      this.championshipPoints = new Array(TOTAL_RACERS).fill(0);
      this.playerCredits = 0;
      this.playerUpgrades = { engine: 0, tires: 0, turbo: 0 };
      this.seasonGridOrder = [];
      this.seasonBots = [];
      this.lastRacePositions = [];
      this.qualifiedGridPos = 0;
      this.qualifiedLapTime = 0;
      this.isQualifying = false;
      if (this.customChampionship) {
        if (!Array.isArray(this.customSchedule)) this.customSchedule = [];
        this.customCursorIndex = 0;
        this.customScheduleWarnTimer = 0;
        this.fadeTransition('CUSTOM_SCHEDULE_SELECT');
        return;
      }
      this.seasonSchedule = this.getChampionshipSchedule();
      this.trackIndex = this.seasonSchedule[0];
      this.loadTrack(this.trackIndex);
      this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
      this.fadeTransition('CAR_SELECT');
    }

    loadTrack(index) {
      this.trackIndex = index;
      const def = TRACK_DEFINITIONS[index];
      const useMirror = (this.gameMode !== 'CHAMPIONSHIP' && this.mirrorTrack);
      this.track = TrackBuilder.build(def, useMirror);
      // Preserva a escolha do jogador (ex: DINÂMICO ou clima escolhido), usando o tema padrão da pista apenas se nada foi definido
      if (!this.chosenEnvCond) {
        this.chosenEnvCond = (def && def.theme) ? def.theme : 'DIA';
      }
      this.envCond = this.chosenEnvCond;
    }

    setupRaceGrid() {
      const selectedModel = CAR_MODELS[this.selectedCarIndex];
      this.cars = [];
      this.finishOrder = [];

      if (!this.seasonBots || this.seasonBots.length < 19) {
        this.initSeasonRoster();
      }

      let botModels = [];
      if (this.gameMode === 'CHAMPIONSHIP') {
        botModels = this.seasonBots.map(b => b.model);
      } else {
        const remainingModels = CAR_MODELS.filter((_, idx) => idx !== this.selectedCarIndex);
        for (let i = remainingModels.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [remainingModels[i], remainingModels[j]] = [remainingModels[j], remainingModels[i]];
        }
        botModels = remainingModels;
      }

      const playerSlot = (!this.isQualifying && this.gameMode !== 'TIME_TRIAL' && this.qualifiedGridPos >= 1 && this.qualifiedGridPos <= TOTAL_RACERS)
        ? this.qualifiedGridPos
        : TOTAL_RACERS;

      // 19 Adversários da CPU com seus carros persistentes e únicos (ocupam os 19 slots restantes)
      if (this.gameMode !== 'TIME_TRIAL' && !this.isQualifying) {
        let botSlotIdx = 0;
        for (let slot = 1; slot <= TOTAL_RACERS; slot++) {
          if (slot === playerSlot) continue;
          const bOrder = botSlotIdx++;
          const botIdx = (this.gameMode === 'CHAMPIONSHIP' && this.seasonGridOrder && this.seasonGridOrder[bOrder] !== undefined)
            ? this.seasonGridOrder[bOrder]
            : bOrder;
          const profile = this.seasonBots[botIdx] || this.seasonBots[bOrder];
          const botModel = (this.gameMode === 'CHAMPIONSHIP') ? profile.model : (botModels[bOrder] || profile.model);
          const bot = new Car(botIdx + 1, botModel, false);
          bot.driverName = profile.driverName;
          bot.driverCode = profile.driverCode;
          bot.bodyColor = profile.bodyColor;
          bot.effectiveMaxSpeed = (this.diffMode === 'ADVANCED') ? 280 : (botModel.maxSpeed || 220);
          bot.aiPersonality = profile.aiPersonality || (slot % 3 === 0 ? 'AGGRESSIVE' : (slot % 3 === 1 ? 'TECHNICAL' : 'PRESSURE_PRONE'));
          bot.pressureTimer = 0;
          const rowFromBack = Math.floor((TOTAL_RACERS - slot) / 2);
          const isLeft = (slot % 2 === 1);
          bot.z = 1600 + rowFromBack * GRID_ROW_SPACING + (isLeft ? GRID_STAGGER_Z : 0);
          bot.x = isLeft ? -GRID_COL_X : GRID_COL_X;
          bot.targetX = bot.x;
          bot.gridStartX = bot.x;
          bot.speed = 0;
          bot.laps = 0;
          bot.totalDistance = bot.z;
          bot.nextLapTarget = START_LINE_Z + this.track.totalLength;
          bot.finishTime = 0;
          bot.steerAngle = 0;
          bot.nitroCharges = 3;
          bot.nitroTimer = 0;
          bot.nitroDecayTimer = 0;
          bot.isNitro = false;
          bot.nitroCooldown = 3.5 + Math.random() * 5.0;
          bot.inSlipstream = false;
          bot.slipstreamIntensity = 0;
          bot.slipstreamDecayTimer = 0;
          bot.slipstreamStoredIntensity = 0;
          bot.slipstreamPeakSpeed = 0;
          bot.launchDelay = 0.04 + ((slot - 1) * 0.01) + Math.random() * 0.14;
          bot.aiSkill = Math.max(0.78, Math.min(0.99, profile.baseAiSkill + (Math.random() - 0.5) * 0.025));
          this.cars.push(bot);
        }
      }

      // Aplica bônus de upgrades do campeonato ao carro do jogador (exclusivo do Modo Normal)
      const isNormalMode = (this.diffMode === 'NORMAL');
      const up = (isNormalMode && this.playerUpgrades) ? this.playerUpgrades : { engine: 0, tires: 0, turbo: 0 };
      const engLvl = Math.max(0, Math.min(3, up.engine || 0));
      const modelSpeedBonuses = (typeof MODEL_ENGINE_SPEED_BONUS !== 'undefined' && MODEL_ENGINE_SPEED_BONUS[selectedModel.id])
        ? MODEL_ENGINE_SPEED_BONUS[selectedModel.id]
        : [0, 8, 16, 24];
      const engineBonusSpeed = isNormalMode ? (modelSpeedBonuses[engLvl] || 0) : 0;
      const engineBonusAccel = isNormalMode ? (engLvl * 0.05) : 0;
      const tireBonusGrip = isNormalMode ? ((up.tires || 0) * 0.06) : 0;
      const turboBonusDuration = isNormalMode ? ((up.turbo || 0) * 0.60) : 0;

      // O JOGADOR COMEÇA EM ÚLTIMO LUGAR (P20) COM O CARRO E COR ESCOLHIDOS!
      this.player = new Car(0, selectedModel, true);
      this.player.driverName = (this.playerName || 'LEANDRO').slice(0, 12);
      const cleanCode = (this.playerName || 'LEA').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
      this.player.driverCode = cleanCode.length === 3 ? cleanCode : (cleanCode + '___').slice(0, 3);
      this.player.bodyColor = CAR_COLORS[this.colorIndex].hex;
      this.player.effectiveMaxSpeed = (this.diffMode === 'ADVANCED') ? 280 : ((selectedModel.maxSpeed || 220) + engineBonusSpeed);
      this.player.accelMultiplier = 1.0 + engineBonusAccel;
      this.player.gripMultiplier = 1.0 + tireBonusGrip;
      this.player.nitroDurationBonus = turboBonusDuration;
      const pRowFromBack = Math.floor((TOTAL_RACERS - playerSlot) / 2);
      const pIsLeft = (playerSlot % 2 === 1);
      this.player.z = (this.gameMode === 'TIME_TRIAL' || this.isQualifying)
        ? 1600
        : (1600 + pRowFromBack * GRID_ROW_SPACING + (pIsLeft ? GRID_STAGGER_Z : 0));
      this.player.x = (this.gameMode === 'TIME_TRIAL' || this.isQualifying) ? 0 : (pIsLeft ? -GRID_COL_X : GRID_COL_X);
      this.player.targetX = this.player.x;
      this.player.gridStartX = this.player.x;
      this.player.speed = 0;
      this.player.laps = 0;
      this.player.totalDistance = this.player.z;
      this.player.nextLapTarget = START_LINE_Z + this.track.totalLength;
      this.player.finishTime = 0;
      this.player.steerAngle = 0;
      this.player.inSlipstream = false;
      this.player.slipstreamIntensity = 0;
      this.blueFlagActive = false;
      this.player.slipstreamDecayTimer = 0;
      this.player.slipstreamStoredIntensity = 0;
      this.player.slipstreamPeakSpeed = 0;
      this.player.nitroCharges = 3;
      this.player.nitroTimer = 0;
      this.player.nitroDecayTimer = 0;
      this.player.inPitLane = false;
      this.player.pitEntered = false;
      this.player.pitTimer = 0;
      this.player.pitUsedLap = -1;
      this.player.eliminated = false;
      this.pitProgress = 0;
      this.lastEliminatedLap = 0;
      this.knockoutActive = (this.gameMode === 'QUICK_RACE' && this.quickKnockout && !this.isQualifying);
      this.knockoutGraceTimer = 18.0;
      this.knockoutTimer = 8.0;
      this.knockoutLastCutName = '';
      this.knockoutCutBannerTimer = 0;
      this.cars.push(this.player);

      this.currentGhostTrail = [];
      this.ghostRecordTimer = 0;

      this.playerRenderPos = { x: INTERNAL_WIDTH / 2, y: INTERNAL_HEIGHT - 32 };
      this.smoothCurveScreenX = 0;
      this.foregroundBots = [];
      if (this.track && this.track.segments) {
        for (let i = 0; i < this.track.segments.length; i++) {
          this.track.segments[i].skidUntil = 0;
        }
      }

      this.raceTimer = 0;
      this.currentLapTime = 0;
      this.bestLapTime = 0;
      this.lastLapTime = 0;
      this.lapBannerTimer = 0;
      this.greenLightsTimer = 0;
      this.finishingRace = false;
      this.finishTimer = 0;
      this.finishFadeAlpha = 0;
      this.f1LeaderboardToggled = false;
      this.particlePool.clear();

      // Clima Dinâmico, Objetivo da Etapa & Rival da Temporada
      this.dynamicWeather = '';
      this.dynamicWeatherTriggered = false;
      this.stageObjective = null;
      this.seasonRivalIndex = -1;
      this.rivalBeaten = false;
      this.overtakesCount = 0;
      this.maxSpeedReached = 0;
      this.pitStopsCount = 0;
      this.slipstreamTime = 0;
      this.prevPlayerRank = TOTAL_RACERS;
      this.lastObjectiveBonus = 0;
      this.lastRivalBonus = 0;

      if (this.gameMode !== 'TIME_TRIAL' && !this.isQualifying && !this.isOnlineRace) {
        const curRain = (this.envTarget && this.envTarget.s) ? (this.envTarget.s.rain || 0) : 0;
        const curSnow = (this.envTarget && this.envTarget.s) ? (this.envTarget.s.snow || 0) : 0;
        if (curRain < 0.1 && curSnow < 0.1 && Math.random() < 0.35) {
          this.dynamicWeather = (Math.random() < 0.65) ? 'RAIN' : 'DUSK';
        }
      }

      if (this.gameMode === 'CHAMPIONSHIP' && !this.isOnlineRace) {
        const objPool = [
          { type: 'PODIUM',    label: 'CHEGAR NO TOP 3',         reward: 1500, done: false },
          { type: 'OVERTAKES', label: 'FAZER 8+ ULTRAPASSAGENS', reward: 1200, done: false },
          { type: 'TOP10',     label: 'CHEGAR NO TOP 10',        reward: 800,  done: false }
        ];
        this.stageObjective = objPool[(this.seasonStage || 0) % objPool.length];
        if (this.seasonBots && this.seasonBots.length >= 19) {
          const pPts = this.championshipPoints[0] || 0;
          let bestBotId = 1, bestDiff = 999999;
          for (let bi = 1; bi <= 19; bi++) {
            const d = Math.abs((this.championshipPoints[bi] || 0) - pPts);
            if (d < bestDiff) { bestDiff = d; bestBotId = bi; }
          }
          this.seasonRivalIndex = bestBotId;
        }
      }
    }

    _getEnvParts(envId) {
      if (envId === 'DINAMICO') return { time: 'DINAMICO', weather: 'LIMPO' };
      if (envId === 'CHUVA') return { time: 'DIA', weather: 'CHUVA' };
      if (envId === 'CHUVA_TARDE') return { time: 'TARDE', weather: 'CHUVA' };
      if (envId === 'CHUVA_NOITE') return { time: 'NOITE', weather: 'CHUVA' };
      if (envId === 'NEVE') return { time: 'DIA', weather: 'NEVE' };
      if (envId === 'NEVE_TARDE') return { time: 'TARDE', weather: 'NEVE' };
      if (envId === 'NEVE_NOITE') return { time: 'NOITE', weather: 'NEVE' };
      if (envId === 'TARDE') return { time: 'TARDE', weather: 'LIMPO' };
      if (envId === 'NOITE') return { time: 'NOITE', weather: 'LIMPO' };
      return { time: 'DIA', weather: 'LIMPO' };
    }

    _buildEnvId(timePart, weatherPart) {
      if (timePart === 'DINAMICO') return 'DINAMICO';
      if (weatherPart === 'CHUVA') {
        return timePart === 'NOITE' ? 'CHUVA_NOITE' : (timePart === 'TARDE' ? 'CHUVA_TARDE' : 'CHUVA');
      }
      if (weatherPart === 'NEVE') {
        return timePart === 'NOITE' ? 'NEVE_NOITE' : (timePart === 'TARDE' ? 'NEVE_TARDE' : 'NEVE');
      }
      return timePart || 'DIA';
    }

    setEnvCond(cond) {
      this.envCond = cond;
      this.chosenEnvCond = cond;
      if (this.envCond === 'DINAMICO') {
        this.initDynamicWeather();
      } else {
        this.envCur = null;
        this.envFrom = null;
        this.envBlend = 1;
        this.envKey = '';
      }
      this.updateEnv(0.016);
    }

    initDynamicWeather() {
      const CHRONO = ['DIA', 'TARDE', 'NOITE'];
      const startIdx = Math.floor(Math.random() * 3);
      this.dynamicPhases = [];
      // Ciclo cronológico natural: DIA -> TARDE -> NOITE -> DIA...
      // Condição meteorológica suave (evita saltar direto de chuva para neve)
      let prevPrecip = 'LIMPO';
      for (let i = 0; i < 24; i++) {
        const hour = CHRONO[(startIdx + i) % 3];
        const r = Math.random();
        let precip = prevPrecip;
        if (prevPrecip === 'LIMPO') {
          precip = r < 0.50 ? 'LIMPO' : (r < 0.80 ? 'CHUVA' : 'NEVE');
        } else {
          precip = r < 0.55 ? prevPrecip : 'LIMPO';
        }
        prevPrecip = precip;
        let preset = hour;
        if (precip === 'CHUVA') {
          preset = (hour === 'DIA') ? 'CHUVA' : (hour === 'TARDE' ? 'CHUVA_TARDE' : 'CHUVA_NOITE');
        } else if (precip === 'NEVE') {
          preset = (hour === 'DIA') ? 'NEVE' : (hour === 'TARDE' ? 'NEVE_TARDE' : 'NEVE_NOITE');
        }
        this.dynamicPhases.push(preset);
      }
      this.envTime = 0;
      this.envCur = null;
      this.envFrom = null;
      this.envBlend = 1;
      this.envKey = '';
    }

    startQualySession() {
      this.isQualifying = true;
      this.startRaceCountdown(true);
    }

    launchOnlineFromLobby() {
      const np = this.netplay;
      if (!np || np.role !== 'HOST' || !np.meta) return;
      if (!(np.meta.guestName && np.meta.hostReady && np.meta.guestReady)) {
        this.audio.playBeep(220, 0.12);
        return;
      }
      const oMode = np.meta.onlineMode || 'QUICK';
      const nextSeq = (np.meta.raceSeq || 0) + 1;
      if (!this.seasonBots || this.seasonBots.length < 19) {
        this.initSeasonRoster();
      }
      const botRoster = [];
      for (let i = 0; i < 18; i++) {
        const prof = this.seasonBots[i];
        const mIdx = CAR_MODELS.indexOf(prof.model);
        botRoster.push([mIdx >= 0 ? mIdx : (i % CAR_MODELS.length), prof.bodyColor || '#64748B']);
      }
      const patch = { status: 'RACING', raceSeq: nextSeq, botRoster };
      if (oMode !== 'QUICK' && (!np.meta.seasonSchedule || np.meta.seasonSchedule.length === 0 || (np.meta.seasonStage || 0) === 0)) {
        let sched = [];
        if (oMode === 'CHAMP_31') {
          sched = this.getChampionshipSchedule();
        } else {
          const pool = Array.from({ length: TRACK_DEFINITIONS.length }, (_, i) => i);
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          sched = pool.slice(0, 10);
        }
        patch.seasonSchedule = sched;
        patch.seasonStage = 0;
        patch.trackIndex = sched[0];
        patch.championshipPoints = { bots: new Array(18).fill(0), host: 0, guest: 0 };
        patch.hostUpgrades = { engine: 0, tires: 0, turbo: 0 };
        patch.guestUpgrades = { engine: 0, tires: 0, turbo: 0 };
      }
      Object.assign(np.meta, patch);
      np.updateMeta(patch);
      this.startOnlineRace();
    }

    finishOnlineUpgradeStep() {
      const np = this.netplay;
      this.isOnlineRace = false;
      this.remoteCar = null;
      if (np && np.connected) {
        const isHost = (np.role === 'HOST');
        const patch = { status: 'LOBBY' };
        if (isHost) {
          patch.hostUpgrades = this.playerUpgrades ? { ...this.playerUpgrades } : { engine: 0, tires: 0, turbo: 0 };
          patch.hostReady = true;
          patch.guestReady = false;
          patch.seasonStage = (this.seasonStage || 0) + 1;
          if (this.seasonSchedule && this.seasonSchedule[patch.seasonStage] !== undefined) {
            patch.trackIndex = this.seasonSchedule[patch.seasonStage];
          }
        } else {
          patch.guestUpgrades = this.playerUpgrades ? { ...this.playerUpgrades } : { engine: 0, tires: 0, turbo: 0 };
          patch.guestReady = true;
        }
        if (np.meta) Object.assign(np.meta, patch);
        np.updateMeta(patch);
      }
      this.onlineSubMode = (np && np.connected) ? 'ROOM' : 'CHOICE';
      this.fadeTransition('ONLINE_LOBBY', () => {
        if (this.audio) {
          this.audio.musicPlaying = false;
          this.audio.playTitleMusic();
        }
      });
    }

    startOnlineRace() {
      if (!this.netplay || !this.netplay.meta) return;
      const meta = this.netplay.meta;
      this.onlineRaceSeq = meta.raceSeq || 1;
      this.netplay.remoteState = null;
      this.netplay.remoteBots = null;
      if (this.netplay.role === 'HOST') {
        this.netplay.clearRaceState();
      }
      this.isOnlineRace = true;
      const oMode = meta.onlineMode || 'QUICK';
      this.onlineChampMode = (oMode !== 'QUICK');
      this.gameMode = this.onlineChampMode ? 'CHAMPIONSHIP' : 'QUICK_RACE';
      this.diffMode = meta.diffMode || 'NORMAL';
      this.mirrorTrack = false;
      this.isQualifying = false;
      this.qualifiedGridPos = 0;

      if (this.onlineChampMode && meta.seasonSchedule && meta.seasonSchedule.length > 0) {
        this.seasonSchedule = [...meta.seasonSchedule];
        this.seasonStage = meta.seasonStage || 0;
        this.trackIndex = this.seasonSchedule[this.seasonStage] || 0;
        if (this.seasonStage === 0) {
          this.playerCredits = 0;
          this.playerUpgrades = { engine: 0, tires: 0, turbo: 0 };
          this.championshipPoints = new Array(TOTAL_RACERS).fill(0);
        } else if (meta.championshipPoints) {
          const isHost = (this.netplay.role === 'HOST');
          const cp = meta.championshipPoints;
          this.championshipPoints = new Array(TOTAL_RACERS).fill(0);
          this.championshipPoints[0] = isHost ? (cp.host || 0) : (cp.guest || 0);
          this.championshipPoints[19] = isHost ? (cp.guest || 0) : (cp.host || 0);
          const bArr = Array.isArray(cp.bots) ? cp.bots : [];
          for (let i = 0; i < 18; i++) {
            this.championshipPoints[i + 1] = bArr[i] || 0;
          }
        }
      } else {
        this.trackIndex = meta.trackIndex || 0;
      }

      this.chosenEnvCond = meta.envCond || 'DIA';
      this.envCond = this.chosenEnvCond;
      this.songIndex = meta.songIndex || 0;
      this.loadTrack(this.trackIndex);
      this.envCur = null;
      this.envFrom = null;
      this.envBlend = 1;
      this.envKey = '';
      this.updateEnv(0.016);

      this.setupOnlineRaceGrid();
      this.countdown = 3.6;
      this.onlineWaitGoTimer = 0;
      this.startLightsStage = 0;
      this.greenLightsTimer = 0;
      this.raceTimer = 0;
      this.currentLapTime = 0;
      this.bestLapTime = 0;
      this.lastLapTime = 0;
      this.finishingRace = false;
      this.finishGraceTimer = 0;
      this.particlePool.clear();
      if (this.audio) {
        this.audio.stopTitleMusic();
        this.audio.setSong(this.songIndex);
        this.audio.startMusic();
      }
      this.state = 'COUNTDOWN';
    }

    setupOnlineRaceGrid() {
      const meta = this.netplay.meta;
      const isHost = (this.netplay.role === 'HOST');
      this.cars = [];
      this.finishOrder = [];
      if (!this.seasonBots || this.seasonBots.length < 19) {
        this.initSeasonRoster();
      }

      const applyOnlineUpgrades = (car, model, up) => {
        if (this.diffMode === 'ADVANCED') {
          car.effectiveMaxSpeed = 280;
          return;
        }
        const u = (this.onlineChampMode && up) ? up : { engine: 0, tires: 0, turbo: 0 };
        const engLvl = Math.max(0, Math.min(3, u.engine || 0));
        const bonuses = (typeof MODEL_ENGINE_SPEED_BONUS !== 'undefined' && MODEL_ENGINE_SPEED_BONUS[model.id])
          ? MODEL_ENGINE_SPEED_BONUS[model.id]
          : [0, 8, 16, 24];
        car.effectiveMaxSpeed = (model.maxSpeed || 220) + (bonuses[engLvl] || 0);
        car.accelMultiplier = 1.0 + engLvl * 0.05;
        car.gripMultiplier = 1.0 + (u.tires || 0) * 0.06;
        car.nitroDurationBonus = (u.turbo || 0) * 0.60;
      };

      // 18 bots nas posições P1..P18
      const syncedRoster = (meta.botRoster && Array.isArray(meta.botRoster)) ? meta.botRoster : null;
      for (let i = 0; i < 18; i++) {
        const slot = i + 1;
        const profile = this.seasonBots[i];
        const rEntry = syncedRoster && syncedRoster[i];
        const bModel = (rEntry && CAR_MODELS[rEntry[0]]) ? CAR_MODELS[rEntry[0]] : profile.model;
        const bColor = (rEntry && rEntry[1]) ? rEntry[1] : (profile.bodyColor || '#64748B');
        const rowFromBack = Math.floor((TOTAL_RACERS - slot) / 2);
        const isLeft = (slot % 2 === 1);
        const z = 1600 + rowFromBack * GRID_ROW_SPACING + (isLeft ? GRID_STAGGER_Z : 0);
        const x = isLeft ? -GRID_COL_X : GRID_COL_X;
        const bot = new Car(i + 1, bModel, false);
        bot.bodyColor = bColor;
        bot.driverCode = profile.driverCode || 'BOT';
        bot.driverName = profile.driverName || 'PILOTO';
        bot.effectiveMaxSpeed = (this.diffMode === 'ADVANCED') ? 280 : (bModel.maxSpeed || 220);
        bot.aiPersonality = profile.aiPersonality || 'TECHNICAL';
        bot.pressureTimer = 0;
        bot.aiSkill = Math.max(0.78, Math.min(0.99, (profile.baseAiSkill || 0.90)));
        bot.launchDelay = 0.04 + ((slot - 1) * 0.01) + Math.random() * 0.14;
        bot.z = z;
        bot.x = x;
        bot.gridStartX = x;
        bot.targetX = x;
        bot.speed = 0;
        bot.laps = 0;
        bot.totalDistance = z;
        bot.nextLapTarget = START_LINE_Z + this.track.totalLength;
        bot.nitroCharges = 3;
        bot.nitroCooldown = 3.5 + Math.random() * 5.0;
        this.cars.push(bot);
      }

      // Host em P19 (-GRID_COL_X), Guest em P20 (+GRID_COL_X)
      const hostModel = CAR_MODELS[meta.hostCarIndex || 0] || CAR_MODELS[0];
      const hostColor = CAR_COLORS[meta.hostColorIndex || 0] || CAR_COLORS[0];
      const guestModel = CAR_MODELS[meta.guestCarIndex || 0] || CAR_MODELS[0];
      const guestColor = CAR_COLORS[meta.guestColorIndex || 0] || CAR_COLORS[0];

      const hostZ = 1600;
      const guestZ = 1600;

      const hostCar = new Car(isHost ? 0 : 19, hostModel, isHost);
      hostCar.bodyColor = hostColor.hex;
      applyOnlineUpgrades(hostCar, hostModel, isHost ? this.playerUpgrades : meta.hostUpgrades);
      hostCar.z = hostZ;
      hostCar.x = -GRID_COL_X;
      hostCar.targetX = hostCar.x;
      hostCar.totalDistance = hostZ;
      hostCar.nextLapTarget = START_LINE_Z + this.track.totalLength;
      hostCar.nitroCharges = 3;
      hostCar.driverName = meta.hostName || 'HOST';
      hostCar.driverCode = (meta.hostName || 'HST').slice(0, 3).toUpperCase();
      hostCar.isRemote = !isHost;

      const guestCar = new Car(isHost ? 19 : 0, guestModel, !isHost);
      guestCar.bodyColor = guestColor.hex;
      applyOnlineUpgrades(guestCar, guestModel, !isHost ? this.playerUpgrades : meta.guestUpgrades);
      guestCar.z = guestZ;
      guestCar.x = GRID_COL_X;
      guestCar.targetX = guestCar.x;
      guestCar.totalDistance = guestZ;
      guestCar.nextLapTarget = START_LINE_Z + this.track.totalLength;
      guestCar.nitroCharges = 3;
      guestCar.driverName = meta.guestName || 'AMIGO';
      guestCar.driverCode = (meta.guestName || 'AMG').slice(0, 3).toUpperCase();
      guestCar.isRemote = isHost;

      this.cars.push(hostCar);
      this.cars.push(guestCar);
      this.player = isHost ? hostCar : guestCar;
      this.remoteCar = isHost ? guestCar : hostCar;
      this.cameraZ = this.wrapZ(this.player.z - PLAYER_Z_OFFSET);
    }

    syncOnlineRace(dt) {
      if (!this.isOnlineRace || !this.netplay || !this.netplay.connected) return;
      const np = this.netplay;
      if (np.meta && np.meta.status === 'RACING' && np.meta.raceSeq && np.meta.raceSeq !== this.onlineRaceSeq) {
        this.startOnlineRace();
        return;
      }

      const p = this.player;
      if (p && this.state === 'RACING') {
        np.sendPlayerState({
          z: Math.round(p.z),
          x: +p.x.toFixed(3),
          speed: Math.round(p.speed),
          steer: +(p.steer || 0).toFixed(2),
          isNitro: !!p.isNitro,
          lap: p.lap || 1,
          td: Math.round(p.totalDistance || 0),
          finished: !!p.finished,
          finishTime: p.finishTime || 0
        }, !!p.finished);
      }

      if (np.role === 'HOST') {
        if (this.state === 'RACING') {
          const botsCompact = [];
          for (let i = 0; i < this.cars.length; i++) {
            const c = this.cars[i];
            if (c.isPlayer || c.isRemote) continue;
            botsCompact.push([Math.round(c.z), +c.x.toFixed(3), Math.round(c.speed), Math.round(c.totalDistance || 0)]);
          }
          np.sendBotsState(botsCompact);
        }
      } else {
        const rb = np.remoteBots;
        let bIdx = 0;
        const leadSec = 0.025;
        const latBlend = Math.min(1, dt * 12);
        const spdBlend = Math.min(1, dt * 10);
        for (let i = 0; i < this.cars.length; i++) {
          const c = this.cars[i];
          if (c.isPlayer || c.isRemote) continue;
          // Dead-reckoning contínuo a 60 FPS para não piscar nem dar saltos
          if (this.state === 'RACING' && c.speed > 0) {
            const stepZ = c.speed * 20 * dt;
            c.z = this.wrapZ(c.z + stepZ);
            c.totalDistance += stepZ;
          }
          const entry = (rb && Array.isArray(rb)) ? rb[bIdx++] : null;
          if (!entry) continue;
          const bSpeed = entry[2] || 0;
          const targetZ = this.wrapZ(entry[0] + bSpeed * 20 * leadSec);
          const dz = this.shortestDeltaZ(targetZ, c.z);
          if (Math.abs(dz) > 1500) {
            c.z = targetZ;
            if (entry[3] !== undefined) c.totalDistance = entry[3] + bSpeed * 20 * leadSec;
          } else if (Math.abs(dz) > 45) {
            const corrRate = (dz > 0) ? Math.min(1, dt * 6) : Math.min(1, dt * 2.5);
            c.z = this.wrapZ(c.z + dz * corrRate);
          }
          c.x += (entry[1] - c.x) * latBlend;
          c.speed += (bSpeed - c.speed) * spdBlend;
          if (entry[3] !== undefined) {
            const targetTd = entry[3] + bSpeed * 20 * leadSec;
            const dtd = targetTd - c.totalDistance;
            if (Math.abs(dtd) > 1500) c.totalDistance = targetTd;
            else if (Math.abs(dtd) > 45) c.totalDistance += dtd * Math.min(1, dt * 5);
          }
        }
      }

      const rs = np.remoteState;
      const rc = this.remoteCar;
      if (rc) {
        if (this.state === 'RACING' && rc.speed > 0) {
          const stepZ = rc.speed * 20 * dt;
          rc.z = this.wrapZ(rc.z + stepZ);
          rc.totalDistance += stepZ;
        }
        if (rs) {
          const leadSec = 0.025;
          const targetZ = this.wrapZ((rs.z || 0) + (rs.speed || 0) * 20 * leadSec);
          const targetTd = (rs.td || 0) + (rs.speed || 0) * 20 * leadSec;
          const latBlend = Math.min(1, dt * 14);
          const dz = this.shortestDeltaZ(targetZ, rc.z);
          if (Math.abs(dz) > 1500) {
            rc.z = targetZ;
            rc.totalDistance = targetTd;
          } else if (Math.abs(dz) > 45) {
            // Correção suave sem puxar o carro para trás bruscamente
            const corrRate = (dz > 0) ? Math.min(1, dt * 6) : Math.min(1, dt * 2.5);
            rc.z = this.wrapZ(rc.z + dz * corrRate);
          }
          rc.x += ((rs.x || 0) - rc.x) * latBlend;
          rc.speed += ((rs.speed || 0) - rc.speed) * Math.min(1, dt * 12);
          rc.steer = rs.steer || 0;
          rc.isNitro = !!rs.isNitro;
          rc.lap = rs.lap || rc.lap;
          if (rs.td !== undefined) {
            const dtd = targetTd - rc.totalDistance;
            if (Math.abs(dtd) > 1500) rc.totalDistance = targetTd;
            else if (Math.abs(dtd) > 45) rc.totalDistance += dtd * Math.min(1, dt * 5);
          }
          if (rs.finished && !rc.finished) {
            rc.finished = true;
            rc.finishTime = rs.finishTime || this.raceTimer;
            if (!this.finishOrder.includes(rc)) this.finishOrder.push(rc);
          }
        }
      }
    }

    finishQualySession(lapTime) {
      const avgPoleSpeed = (this.diffMode === 'ADVANCED') ? 274 : 268;
      const poleTime = this.track.totalLength / (avgPoleSpeed * 20);
      const p20Time = poleTime * 1.15;
      const rank = Math.max(1, Math.min(TOTAL_RACERS, Math.round(1 + ((lapTime - poleTime) / Math.max(0.1, p20Time - poleTime)) * 19)));
      this.qualifiedGridPos = rank;
      this.qualifiedLapTime = lapTime;
      this.isQualifying = false;
      this.finishingRace = false;
      this.finishTimer = 0;
      this.finishFadeAlpha = 0;
      this.audio.silenceEffects();
      this.audio.musicPlaying = false;
      this.audio.playTitleMusic();
      this.audio.playBeep(880, 0.22);
      this.setupCooldown = 0.35;
      this.fadeTransition('RACE_SETUP');
    }

    startRaceCountdown(keepQualy = false) {
      if (!keepQualy) this.isQualifying = false;
      this.setupRaceGrid();
      this.state = 'COUNTDOWN';
      this.countdown = 3.6;
      this.onlineWaitGoTimer = 0;
      this.startLightsStage = 0;
      this.greenLightsTimer = 0;
      this.finishingRace = false;
      this.finishTimer = 0;
      this.finishFadeAlpha = 0;
      this.f1LeaderboardToggled = false;
      if (this.envCond === 'DINAMICO') {
        this.initDynamicWeather();
      } else {
        this.envCur = null;
        this.envFrom = null;
        this.envBlend = 1;
        this.envKey = '';
      }
      this.updateEnv(0.016);
      if (this.audio) {
        this.audio.stopTitleMusic();
        this.audio.musicPlaying = true;
        this.audio.restartMusic();
        this.audio.startRaceEffects();
      }
    }

    wrapZ(z) {
      const len = this.track.totalLength;
      return ((z % len) + len) % len;
    }

    shortestDeltaZ(zA, zB) {
      const len = this.track.totalLength;
      let dz = (zA - zB) % len;
      if (dz > len / 2) dz -= len;
      if (dz < -len / 2) dz += len;
      return dz;
    }

    findSegment(z) {
      const segIndex = Math.floor(z / SEGMENT_LENGTH) % this.track.segments.length;
      return this.track.segments[(segIndex + this.track.segments.length) % this.track.segments.length];
    }

    getHorizonY(def) {
      const isRaceView = (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN');
      if (isRaceView) {
        return (INTERNAL_HEIGHT / 2) + (this.horizonPitchOffset || 0);
      }
      return INTERNAL_HEIGHT / 2;
    }

    project(p, cameraX, cameraY, cameraZ) {
      const depth = this.currentCameraDepth || CAMERA_DEPTH;
      const roadW = this.getRoadWidth();
      p.camera.x = (p.world.x || 0) - cameraX;
      p.camera.y = (p.world.y || 0) - cameraY;
      p.camera.z = (p.world.z || 0) - cameraZ;
      p.screen.scale = depth / p.camera.z;
      p.screen.x = (INTERNAL_WIDTH / 2) + (p.screen.scale * p.camera.x * REF_WIDTH / 2);
      p.screen.y = (INTERNAL_HEIGHT / 2) - (p.screen.scale * p.camera.y * INTERNAL_HEIGHT / 2);
      p.screen.w = (p.screen.scale * roadW * REF_WIDTH / 2);
    }

    projectInterpolated(seg, pct) {
      const depth = this.currentCameraDepth || CAMERA_DEPTH;
      const roadW = this.getRoadWidth();
      const camX = (1 - pct) * seg.p1.camera.x + pct * seg.p2.camera.x;
      const camY = (1 - pct) * seg.p1.camera.y + pct * seg.p2.camera.y;
      const camZ = Math.max(depth + 1, (1 - pct) * seg.p1.camera.z + pct * seg.p2.camera.z);
      const scale = depth / camZ;
      return {
        x: (INTERNAL_WIDTH / 2) + (scale * camX * REF_WIDTH / 2),
        y: (INTERNAL_HEIGHT / 2) - (scale * camY * INTERNAL_HEIGHT / 2),
        w: scale * roadW * REF_WIDTH / 2
      };
    }

    // ==========================================
    // FÍSICA E ATUALIZAÇÃO
    // ==========================================
    update(dt) {
      // Atualização do fade suave de transição dos menus
      if (this.menuFadeState === 'fading_out') {
        this.menuFadeAlpha += dt / this.menuFadeDuration;
        if (this.menuFadeAlpha >= 1) {
          this.menuFadeAlpha = 1;
          this.menuFadeState = 'fading_in';
          if (this.menuFadeTargetState) {
            this.state = this.menuFadeTargetState;
          }
          if (this.menuFadeOnMid) {
            try { this.menuFadeOnMid(); } catch (e) { console.error(e); }
          }
        }
        return;
      } else if (this.menuFadeState === 'fading_in') {
        this.menuFadeAlpha -= dt / this.menuFadeDuration;
        if (this.menuFadeAlpha <= 0) {
          this.menuFadeAlpha = 0;
          this.menuFadeState = 'idle';
          this.menuFadeTargetState = null;
          this.menuFadeOnMid = null;
        }
      }

      if (this.input && typeof this.input.pollGamepad === 'function') {
        this.input.pollGamepad(dt);
      }

      // Se as configurações estiverem abertas, isola o jogo no fundo, silencia efeitos e impede que qualquer ação despause
      if (this.input && typeof this.input.isSettingsOpen === 'function' && this.input.isSettingsOpen()) {
        if (this.audio) this.audio.silenceEffects();
        if (this.input.clearPulses) this.input.clearPulses();
        return;
      }
      if (this.input.justPressedM) {
        this.audio.enabled = !this.audio.enabled;
        if (!this.audio.enabled) {
          this.audio.silenceEffects();
        } else {
          this.audio.playBeep(440, 0.08);
        }
      }

      if (this.input.justPressedLeaderboard) {
        this.f1LeaderboardToggled = !this.f1LeaderboardToggled;
      }
      if ((this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED') && this.input.lastCanvasClick) {
        if (this.input.lastCanvasClick.x <= 80 && this.input.lastCanvasClick.y <= 50) {
          this.f1LeaderboardToggled = !this.f1LeaderboardToggled;
          this.input.lastCanvasClick = null;
        }
      }

      if (this.pauseBtn) {
        const isRacingState = (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN');
        this.pauseBtn.style.display = isRacingState ? 'flex' : 'none';
        if (this.topUtilityBar) this.topUtilityBar.classList.toggle('in-race', isRacingState);
        const isPaused = (this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN');
        this.pauseBtn.textContent = isPaused ? '▶' : '⏸';
        this.pauseBtn.title = isPaused ? 'Continuar Corrida' : 'Pausar Jogo';
        this.pauseBtn.classList.toggle('active', isPaused);
      }

      const btnB = document.getElementById('btn-b');
      if (btnB) {
        const isRacingState = (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN');
        if (isRacingState) {
          const isF1Active = !!(this.f1LeaderboardToggled || (this.input && this.input.leaderboard));
          btnB.classList.toggle('active', isF1Active);
        } else {
          btnB.classList.remove('active');
        }
      }

      if (this.isOnlineRace && (this.state === 'COUNTDOWN' || this.state === 'PAUSED') && this.netplay && this.netplay.meta && this.netplay.meta.status === 'RACING' && this.netplay.meta.raceSeq && this.netplay.meta.raceSeq !== this.onlineRaceSeq) {
        this.startOnlineRace();
        return;
      }

      if (this.state === 'TROPHY_ROOM') {
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.updateSkyScroll(dt);
        this.updateEnv(dt);
        if (this.input.lastCanvasClick || this.input.justPressedEnter || this.input.justPressedEsc) {
          this.input.lastCanvasClick = null;
          this.audio.playBeep(330, 0.06);
          this.fadeTransition('MENU');
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'MENU') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const cx = INTERNAL_WIDTH / 2;
        const touchSafe = this.input.touchControlsVisible;
        const btnW = touchSafe ? 144 : 156;
        const btnH = touchSafe ? 16 : 17;
        const btnX = Math.round(cx - btnW / 2);
        const slant = 5;
        const btn0_Y = touchSafe ? 100 : 104;
        const btn1_Y = touchSafe ? 120 : 125;
        const btn2_Y = touchSafe ? 140 : 146;

        let shouldAdvance = false;
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          // Engrenagem no canto superior direito
          if (click.x >= INTERNAL_WIDTH - 38 && click.y <= 38) {
            const gearBtn = document.getElementById('gear-btn');
            if (gearBtn) gearBtn.click();
            this.input.clearPulses();
            return;
          }

          // Botão Sala de Troféus no canto superior esquerdo
          if (click.x >= 6 && click.x <= 72 && click.y >= 6 && click.y <= 22) {
            this.audio.playBeep(523, 0.08);
            this.fadeTransition('TROPHY_ROOM');
            this.input.clearPulses();
            return;
          }

          // Botão 0 (INICIAR NOVO JOGO)
          if (click.x >= btnX && click.x <= btnX + btnW + slant && click.y >= btn0_Y && click.y <= btn0_Y + btnH) {
            this.mainMenuSelection = 0;
            shouldAdvance = true;
          }
          // Botão 1 (CONTINUAR)
          else if (click.x >= btnX && click.x <= btnX + btnW + slant && click.y >= btn1_Y && click.y <= btn1_Y + btnH) {
            this.mainMenuSelection = 1;
            shouldAdvance = true;
          }
          // Botão 2 (ONLINE 2P)
          else if (click.x >= btnX && click.x <= btnX + btnW + slant && click.y >= btn2_Y && click.y <= btn2_Y + btnH) {
            this.mainMenuSelection = 2;
            shouldAdvance = true;
          }
        }

        if (this.input.justPressedUp) {
          this.mainMenuSelection = (this.mainMenuSelection - 1 + 3) % 3;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedDown) {
          this.mainMenuSelection = (this.mainMenuSelection + 1) % 3;
          this.audio.playBeep(440, 0.05);
        }

        if (this.input.justPressedEnter) {
          shouldAdvance = true;
        }

        if (shouldAdvance) {
          this.audio.playBeep(480, 0.08);
          this.isOnlineRace = false;
          if (this.mainMenuSelection === 0) {
            this.fadeTransition('MODE_SELECT');
          } else if (this.mainMenuSelection === 1) {
            this.slotSelectMode = 'CONTINUE';
            this.selectedSlotIndex = 0;
            this.slotDeleteConfirm = null;
            this.slotOverwriteConfirm = null;
            this.fadeTransition('SLOT_SELECT');
          } else {
            this.onlineSubMode = (this.netplay && this.netplay.connected) ? 'ROOM' : 'CHOICE';
            this.fadeTransition('ONLINE_LOBBY');
          }
          this.input.clearPulses();
          return;
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'ONLINE_LOBBY') {
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getOnlineLobbyLayout();
        const np = this.netplay;
        const sub = this.onlineSubMode || 'CHOICE';
        const showCodeInput = (sub === 'JOIN_CODE');
        if (this.nameWrapper && this.nameInput) {
          if (showCodeInput) {
            if (!this.nameWrapper.classList.contains('show')) {
              this.nameInput.maxLength = 6;
              this.nameInput.placeholder = 'CÓDIGO';
              this.nameInput.value = '';
              this.nameWrapper.classList.add('show');
              this.nameInput.focus();
            }
          } else {
            this.nameWrapper.classList.remove('show');
          }
        }

        // Convidado inicia automaticamente quando Host dispara a corrida
        if (sub === 'ROOM' && np && np.meta && np.meta.status === 'RACING' && np.meta.raceSeq !== this.onlineRaceSeq) {
          this.startOnlineRace();
          this.input.clearPulses();
          return;
        }

        if (sub === 'ROOM' && np && !np.connected) {
          this.onlineSubMode = 'CHOICE';
        }

        const hit = (b, click) => b && click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h;

        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          if (hit(L.btnBack, click)) {
            this.audio.playBeep(330, 0.06);
            if (sub === 'JOIN_CODE') {
              this.onlineSubMode = 'CHOICE';
            } else if (sub === 'ROOM') {
              if (np) np.leaveRoom();
              this.onlineSubMode = 'CHOICE';
            } else {
              this.fadeTransition('MENU');
            }
            this.input.clearPulses();
            return;
          }

          if (sub === 'CHOICE') {
            if (hit(L.btnCreate, click) && np) {
              this.audio.playBeep(523, 0.1);
              np.createRoom({
                name: this.playerName || 'HOST',
                carIndex: this.selectedCarIndex || 0,
                colorIndex: this.colorIndex || 0,
                trackIndex: this.trackIndex || 0,
                envCond: this.chosenEnvCond || 'DIA',
                songIndex: this.songIndex || 0
              }).then((code) => {
                if (code) this.onlineSubMode = 'ROOM';
              });
            } else if (hit(L.btnJoin, click)) {
              this.audio.playBeep(440, 0.08);
              if (np) np.errorMsg = '';
              this.onlineSubMode = 'JOIN_CODE';
            }
          } else if (sub === 'JOIN_CODE') {
            if (hit(L.btnJoinGo, click)) {
              this.input.justPressedEnter = true;
            }
          } else if (sub === 'ROOM' && np && np.meta) {
            const isHost = (np.role === 'HOST');
            const updateMyCar = () => {
              if (isHost) {
                np.updateMeta({ hostCarIndex: this.selectedCarIndex, hostColorIndex: this.colorIndex });
              } else {
                np.updateMeta({ guestCarIndex: this.selectedCarIndex, guestColorIndex: this.colorIndex });
              }
            };
            if (hit(L.btnCarPrev, click)) {
              this.selectedCarIndex = (this.selectedCarIndex - 1 + CAR_MODELS.length) % CAR_MODELS.length;
              this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
              this.audio.playBeep(440, 0.05);
              updateMyCar();
            } else if (hit(L.btnCarNext, click)) {
              this.selectedCarIndex = (this.selectedCarIndex + 1) % CAR_MODELS.length;
              this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
              this.audio.playBeep(440, 0.05);
              updateMyCar();
            } else if (hit(L.btnColNext, click)) {
              this.colorIndex = (this.colorIndex + 1) % CAR_COLORS.length;
              this.audio.playBeep(440, 0.05);
              updateMyCar();
            } else if (isHost && hit(L.btnTrkPrev, click)) {
              const nextT = ((np.meta.trackIndex || 0) - 1 + TRACK_DEFINITIONS.length) % TRACK_DEFINITIONS.length;
              this.audio.playBeep(440, 0.05);
              np.updateMeta({ trackIndex: nextT });
            } else if (isHost && hit(L.btnTrkNext, click)) {
              const nextT = ((np.meta.trackIndex || 0) + 1) % TRACK_DEFINITIONS.length;
              this.audio.playBeep(440, 0.05);
              np.updateMeta({ trackIndex: nextT });
            } else if (isHost && hit(L.btnEnvNext, click)) {
              const envList = ['DIA', 'TARDE', 'NOITE', 'CHUVA_DIA', 'CHUVA_NOITE', 'NEVE_DIA'];
              const idx = envList.indexOf(np.meta.envCond || 'DIA');
              const nextE = envList[(idx + 1) % envList.length];
              this.audio.playBeep(440, 0.05);
              np.updateMeta({ envCond: nextE });
            } else if (isHost && hit(L.btnMode, click) && (np.meta.seasonStage || 0) === 0) {
              const modes = ['QUICK', 'CHAMP_31', 'CHAMP_10'];
              const mIdx = modes.indexOf(np.meta.onlineMode || 'QUICK');
              const nextM = modes[(mIdx + 1) % modes.length];
              this.audio.playBeep(440, 0.06);
              np.updateMeta({ onlineMode: nextM, seasonStage: 0, seasonSchedule: [] });
            } else if (isHost && hit(L.btnDiff, click) && (np.meta.seasonStage || 0) === 0) {
              const nextD = ((np.meta.diffMode || 'NORMAL') === 'NORMAL') ? 'ADVANCED' : 'NORMAL';
              this.audio.playBeep(440, 0.06);
              np.updateMeta({ diffMode: nextD });
            } else if (hit(L.btnReady, click)) {
              this.audio.playBeep(523, 0.08);
              if (isHost) np.updateMeta({ hostReady: !np.meta.hostReady });
              else np.updateMeta({ guestReady: !np.meta.guestReady });
            } else if (isHost && hit(L.btnStart, click)) {
              this.launchOnlineFromLobby();
              this.input.clearPulses();
              return;
            }
          }
        }

        if (sub === 'ROOM' && this.input.justPressedEnter && np && np.role === 'HOST' && np.meta) {
          this.launchOnlineFromLobby();
          this.input.clearPulses();
          return;
        }

        if (sub === 'JOIN_CODE' && this.input.justPressedEnter && np) {
          const code = this.nameInput ? this.nameInput.value : '';
          np.joinRoom(code, {
            name: this.playerName || 'AMIGO',
            carIndex: this.selectedCarIndex || 0,
            colorIndex: this.colorIndex || 0
          }).then((ok) => {
            if (ok) {
              if (this.nameInput) {
                this.nameInput.maxLength = 12;
                this.nameInput.placeholder = 'JOGADOR';
                this.nameInput.value = this.playerName || 'JOGADOR';
              }
              if (this.nameWrapper) this.nameWrapper.classList.remove('show');
              this.onlineSubMode = 'ROOM';
              this.audio.playBeep(587, 0.12);
            } else {
              this.audio.playBeep(220, 0.14);
            }
          });
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          if (sub === 'JOIN_CODE') {
            this.onlineSubMode = 'CHOICE';
          } else if (sub === 'ROOM') {
            if (np) np.leaveRoom();
            this.onlineSubMode = 'CHOICE';
          } else {
            this.fadeTransition('MENU');
          }
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'MODE_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getModeSelectLayout();
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          // Clique no botão VOLTAR
          if (click.x >= L.btnBack.x && click.x <= L.btnBack.x + L.btnBack.w &&
              click.y >= L.btnBack.y && click.y <= L.btnBack.y + L.btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.fadeTransition('MENU');
            this.input.clearPulses();
            return;
          }

          // Clique no toggle Oficial / Custom / Copas Regionais dentro do card 0
          if (L.btnChampType &&
              click.x >= L.btnChampType.x && click.x <= L.btnChampType.x + L.btnChampType.w &&
              click.y >= L.btnChampType.y && click.y <= L.btnChampType.y + L.btnChampType.h) {
            this.selectedModeIndex = 0;
            const champCycle = ['OFFICIAL', 'CUSTOM', 'COPA_NORTE', 'COPA_NE', 'COPA_CO', 'COPA_SE', 'COPA_SUL'];
            const cIdx = (champCycle.indexOf(this.champSubMode || 'OFFICIAL') + 1) % champCycle.length;
            this.champSubMode = champCycle[cIdx];
            this.customChampionship = (this.champSubMode === 'CUSTOM');
            this.audio.playBeep(523, 0.07);
          } else if (click.x >= L.card0.x && click.x <= L.card0.x + L.card0.w &&
              click.y >= L.card0.y && click.y <= L.card0.y + L.card0.h) {
            // Clique no card 0 (Campeonato) — seleciona sem avançar
            this.selectedModeIndex = 0;
            this.audio.playBeep(440, 0.06);
          }

          // Clique no card 1 (Corrida Rápida / Eliminação) — se já selecionado, alterna Eliminação
          if (click.x >= L.card1.x && click.x <= L.card1.x + L.card1.w &&
              click.y >= L.card1.y && click.y <= L.card1.y + L.card1.h) {
            if (this.selectedModeIndex === 1) {
              this.quickKnockout = !this.quickKnockout;
              this.audio.playBeep(523, 0.06);
            } else {
              this.selectedModeIndex = 1;
              this.audio.playBeep(440, 0.06);
            }
          }

          // Clique no card 2 (Contra o Relógio / Time Trial) — seleciona sem avançar
          if (L.card2 && click.x >= L.card2.x && click.x <= L.card2.x + L.card2.w &&
              click.y >= L.card2.y && click.y <= L.card2.y + L.card2.h) {
            this.selectedModeIndex = 2;
            this.audio.playBeep(440, 0.06);
          }

          // Clique no botão CONTINUAR
          if (click.x >= L.btnConfirm.x && click.x <= L.btnConfirm.x + L.btnConfirm.w &&
              click.y >= L.btnConfirm.y && click.y <= L.btnConfirm.y + L.btnConfirm.h) {
            this.input.justPressedEnter = true;
          }
        }

        if (this.input.justPressedLeft) {
          this.selectedModeIndex = (this.selectedModeIndex - 1 + 3) % 3;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedRight) {
          this.selectedModeIndex = (this.selectedModeIndex + 1) % 3;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedUp || this.input.justPressedDown) {
          if (this.selectedModeIndex === 0) {
            const champCycle = ['OFFICIAL', 'CUSTOM', 'COPA_NORTE', 'COPA_NE', 'COPA_CO', 'COPA_SE', 'COPA_SUL'];
            const cIdx = (champCycle.indexOf(this.champSubMode || 'OFFICIAL') + 1) % champCycle.length;
            this.champSubMode = champCycle[cIdx];
            this.customChampionship = (this.champSubMode === 'CUSTOM');
            this.audio.playBeep(523, 0.06);
          } else if (this.selectedModeIndex === 1) {
            this.quickKnockout = !this.quickKnockout;
            this.audio.playBeep(523, 0.06);
          } else {
            this.selectedModeIndex = (this.selectedModeIndex + 1) % 3;
            this.audio.playBeep(440, 0.05);
          }
        }

        if (this.input.justPressedEnter) {
          this.audio.playBeep(523, 0.12);
          if (this.selectedModeIndex === 0) {
            this.gameMode = 'CHAMPIONSHIP';
            this.selectedDiffIndex = 0;
            this.fadeTransition('DIFFICULTY_SELECT');
          } else if (this.selectedModeIndex === 1) {
            this.gameMode = 'QUICK_RACE';
            this.selectedDiffIndex = 0;
            this.fadeTransition('DIFFICULTY_SELECT');
          } else {
            this.gameMode = 'TIME_TRIAL';
            this.selectedDiffIndex = 0;
            this.fadeTransition('TRACK_SELECT');
          }
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.fadeTransition('MENU');
          this.input.clearPulses();
          return;
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'DIFFICULTY_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getDifficultySelectLayout();
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          if (click.x >= L.btnBack.x && click.x <= L.btnBack.x + L.btnBack.w &&
              click.y >= L.btnBack.y && click.y <= L.btnBack.y + L.btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.fadeTransition('MODE_SELECT');
            this.input.clearPulses();
            return;
          }

          if (click.x >= L.card0.x && click.x <= L.card0.x + L.card0.w &&
              click.y >= L.card0.y && click.y <= L.card0.y + L.card0.h) {
            this.selectedDiffIndex = 0;
            this.audio.playBeep(440, 0.06);
          }

          if (click.x >= L.card1.x && click.x <= L.card1.x + L.card1.w &&
              click.y >= L.card1.y && click.y <= L.card1.y + L.card1.h) {
            this.selectedDiffIndex = 1;
            this.audio.playBeep(440, 0.06);
          }

          if (click.x >= L.btnConfirm.x && click.x <= L.btnConfirm.x + L.btnConfirm.w &&
              click.y >= L.btnConfirm.y && click.y <= L.btnConfirm.y + L.btnConfirm.h) {
            this.input.justPressedEnter = true;
          }
        }

        if (this.input.justPressedLeft || this.input.justPressedRight || this.input.justPressedUp || this.input.justPressedDown) {
          this.selectedDiffIndex = this.selectedDiffIndex === 0 ? 1 : 0;
          this.audio.playBeep(440, 0.05);
        }

        if (this.input.justPressedEnter) {
          this.audio.playBeep(523, 0.12);
          this.diffMode = (this.selectedDiffIndex === 0) ? 'NORMAL' : 'ADVANCED';
          if (this.gameMode === 'CHAMPIONSHIP') {
            this.slotSelectMode = 'NEW';
            this.selectedSlotIndex = 0;
            this.slotDeleteConfirm = null;
            this.slotOverwriteConfirm = null;
            this.fadeTransition('SLOT_SELECT');
          } else {
            this.selectedQuickTrackIndex = 0;
            this.trackIndex = 0;
            this.loadTrack(0);
            this.fadeTransition('TRACK_SELECT');
          }
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.fadeTransition('MODE_SELECT');
          this.input.clearPulses();
          return;
        }

        this.input.clearPulses();
        return;
      }

      if (this.state === 'TRACK_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getTrackSelectLayout();
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          // Clique no botão VOLTAR
          if (L.btnBack && click.x >= L.btnBack.x && click.x <= L.btnBack.x + L.btnBack.w &&
              click.y >= L.btnBack.y && click.y <= L.btnBack.y + L.btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.fadeTransition('DIFFICULTY_SELECT');
            this.input.clearPulses();
            return;
          }

          // Clique no botão NORMAL / ESPELHO
          if (L.btnMirror && click.x >= L.btnMirror.x && click.x <= L.btnMirror.x + L.btnMirror.w &&
              click.y >= L.btnMirror.y && click.y <= L.btnMirror.y + L.btnMirror.h) {
            this.mirrorTrack = !this.mirrorTrack;
            this.loadTrack(this.trackIndex);
            this.audio.playBeep(500, 0.07);
          }

          // Clique no botão CONFIRMAR
          if (L.btnConfirm && click.x >= L.btnConfirm.x && click.x <= L.btnConfirm.x + L.btnConfirm.w &&
              click.y >= L.btnConfirm.y && click.y <= L.btnConfirm.y + L.btnConfirm.h) {
            this.input.justPressedEnter = true;
          }

          // Clique na seta lateral PREV (◀)
          if (L.btnPrev && click.x >= L.btnPrev.x && click.x <= L.btnPrev.x + L.btnPrev.w &&
              click.y >= L.btnPrev.y && click.y <= L.btnPrev.y + L.btnPrev.h) {
            this.input.justPressedLeft = true;
          }

          // Clique na seta lateral NEXT (▶)
          if (L.btnNext && click.x >= L.btnNext.x && click.x <= L.btnNext.x + L.btnNext.w &&
              click.y >= L.btnNext.y && click.y <= L.btnNext.y + L.btnNext.h) {
            this.input.justPressedRight = true;
          }

          // Clique em qualquer um dos 27 chips de estado da grade
          if (L.chips) {
            for (let k = 0; k < L.chips.length; k++) {
              const c = L.chips[k];
              if (click.x >= c.x && click.x <= c.x + c.w && click.y >= c.y && click.y <= c.y + c.h) {
                this.selectedQuickTrackIndex = c.i;
                this.trackIndex = c.i;
                this.loadTrack(c.i);
                this.audio.playBeep(440, 0.06);
                break;
              }
            }
          }
        }

        const chips = (L && L.chips && L.chips.length) ? L.chips : null;
        const curChipPos = chips ? chips.findIndex(c => c.i === this.selectedQuickTrackIndex) : -1;

        if (this.input.justPressedLeft) {
          if (chips && curChipPos !== -1) {
            this.selectedQuickTrackIndex = chips[(curChipPos - 1 + chips.length) % chips.length].i;
          } else {
            this.selectedQuickTrackIndex = (this.selectedQuickTrackIndex - 1 + TRACK_DEFINITIONS.length) % TRACK_DEFINITIONS.length;
          }
          this.trackIndex = this.selectedQuickTrackIndex;
          this.loadTrack(this.trackIndex);
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedRight) {
          if (chips && curChipPos !== -1) {
            this.selectedQuickTrackIndex = chips[(curChipPos + 1) % chips.length].i;
          } else {
            this.selectedQuickTrackIndex = (this.selectedQuickTrackIndex + 1) % TRACK_DEFINITIONS.length;
          }
          this.trackIndex = this.selectedQuickTrackIndex;
          this.loadTrack(this.trackIndex);
          this.audio.playBeep(440, 0.05);
        }
        const moveTrackVertical = (dir) => {
          if (!chips || curChipPos === -1) return;
          const cur = chips[curChipPos];
          const curCx = cur.x + cur.w / 2;
          // Agrupa fileiras únicas por coordenada Y
          const rowYs = [];
          for (let k = 0; k < chips.length; k++) {
            const cy = Math.round(chips[k].y);
            if (!rowYs.some(ry => Math.abs(ry - cy) < 4)) rowYs.push(cy);
          }
          rowYs.sort((a, b) => a - b);
          const curRowIdx = rowYs.findIndex(ry => Math.abs(ry - cur.y) < 4);
          if (curRowIdx === -1 || rowYs.length < 2) return;
          const nextRowY = rowYs[(curRowIdx + dir + rowYs.length) % rowYs.length];
          let bestChip = cur;
          let bestDist = Infinity;
          for (let k = 0; k < chips.length; k++) {
            const ch = chips[k];
            if (Math.abs(ch.y - nextRowY) < 4) {
              const dist = Math.abs((ch.x + ch.w / 2) - curCx);
              if (dist < bestDist) {
                bestDist = dist;
                bestChip = ch;
              }
            }
          }
          this.selectedQuickTrackIndex = bestChip.i;
          this.trackIndex = this.selectedQuickTrackIndex;
          this.loadTrack(this.trackIndex);
          this.audio.playBeep(440, 0.05);
        };
        if (this.input.justPressedUp) {
          moveTrackVertical(-1);
        }
        if (this.input.justPressedDown) {
          moveTrackVertical(1);
        }

        if (this.input.justPressedEnter) {
          this.audio.playBeep(523, 0.12);
          this.trackIndex = this.selectedQuickTrackIndex;
          this.loadTrack(this.trackIndex);
          this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
          this.fadeTransition('CAR_SELECT');
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.fadeTransition('DIFFICULTY_SELECT');
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'CUSTOM_SCHEDULE_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);
        if (this.customScheduleWarnTimer > 0) {
          this.customScheduleWarnTimer = Math.max(0, this.customScheduleWarnTimer - dt);
        }

        const L = this.getCustomScheduleLayout();
        const toggleTrack = (idx) => {
          const pos = this.customSchedule.indexOf(idx);
          if (pos !== -1) {
            this.customSchedule.splice(pos, 1);
            this.audio.playBeep(360, 0.05);
          } else if (this.customSchedule.length < TRACK_DEFINITIONS.length) {
            this.customSchedule.push(idx);
            this.audio.playBeep(523, 0.06);
          }
        };

        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          if (L.btnBack && click.x >= L.btnBack.x && click.x <= L.btnBack.x + L.btnBack.w &&
              click.y >= L.btnBack.y && click.y <= L.btnBack.y + L.btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.slotSelectMode = 'NEW';
            this.fadeTransition('SLOT_SELECT');
            this.input.clearPulses();
            return;
          }

          if (L.btnConfirm && click.x >= L.btnConfirm.x && click.x <= L.btnConfirm.x + L.btnConfirm.w &&
              click.y >= L.btnConfirm.y && click.y <= L.btnConfirm.y + L.btnConfirm.h) {
            this.input.justPressedEnter = true;
          }

          if (L.btnRandom && click.x >= L.btnRandom.x && click.x <= L.btnRandom.x + L.btnRandom.w &&
              click.y >= L.btnRandom.y && click.y <= L.btnRandom.y + L.btnRandom.h) {
            const pool = TRACK_DEFINITIONS.map((t, i) => (t && !t.isTestTrack) ? i : -1).filter(i => i !== -1);
            for (let i = pool.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            this.customSchedule = pool.slice(0, 10);
            this.customScheduleWarnTimer = 0;
            this.audio.playBeep(587, 0.08);
            this.input.clearPulses();
            return;
          }

          if (L.btnClear && click.x >= L.btnClear.x && click.x <= L.btnClear.x + L.btnClear.w &&
              click.y >= L.btnClear.y && click.y <= L.btnClear.y + L.btnClear.h) {
            this.customSchedule = [];
            this.audio.playBeep(300, 0.07);
            this.input.clearPulses();
            return;
          }

          if (L.chips) {
            for (let c = 0; c < L.chips.length; c++) {
              const chip = L.chips[c];
              if (click.x >= chip.x && click.x <= chip.x + chip.w &&
                  click.y >= chip.y && click.y <= chip.y + chip.h) {
                this.customCursorIndex = chip.i;
                toggleTrack(chip.i);
                this.customScheduleWarnTimer = 0;
                this.input.clearPulses();
                return;
              }
            }
          }
        }

        if (this.input.justPressedLeft) {
          this.customCursorIndex = (this.customCursorIndex - 1 + TRACK_DEFINITIONS.length) % TRACK_DEFINITIONS.length;
          this.audio.playBeep(330, 0.04);
        }
        if (this.input.justPressedRight) {
          this.customCursorIndex = (this.customCursorIndex + 1) % TRACK_DEFINITIONS.length;
          this.audio.playBeep(330, 0.04);
        }
        if (this.input.justPressedUp) {
          if (this.customCursorIndex < 4) {
            this.customCursorIndex = Math.min(TRACK_DEFINITIONS.length - 1, 22 + this.customCursorIndex);
          } else if (this.customCursorIndex < 13) {
            this.customCursorIndex = Math.min(3, Math.floor((this.customCursorIndex - 4) / 2.3));
          } else {
            this.customCursorIndex -= 9;
          }
          this.audio.playBeep(330, 0.04);
        }
        if (this.input.justPressedDown) {
          if (this.customCursorIndex < 4) {
            this.customCursorIndex = 4 + Math.min(8, this.customCursorIndex * 2);
          } else if (this.customCursorIndex < 22) {
            this.customCursorIndex = Math.min(TRACK_DEFINITIONS.length - 1, this.customCursorIndex + 9);
          } else {
            this.customCursorIndex = Math.min(3, Math.floor((this.customCursorIndex - 22) / 2.3));
          }
          this.audio.playBeep(330, 0.04);
        }
        if (this.input.justPressedSpace) {
          toggleTrack(this.customCursorIndex);
          this.customScheduleWarnTimer = 0;
        }

        if (this.input.justPressedEnter) {
          if (this.customSchedule.length >= 5) {
            this.audio.playBeep(523, 0.12);
            this.seasonSchedule = [...this.customSchedule];
            this.seasonStage = 0;
            this.trackIndex = this.seasonSchedule[0];
            this.loadTrack(this.trackIndex);
            this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
            this.fadeTransition('CAR_SELECT');
          } else {
            this.audio.playBeep(220, 0.14);
            this.customScheduleWarnTimer = 1.8;
          }
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.slotSelectMode = 'NEW';
          this.fadeTransition('SLOT_SELECT');
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'CAR_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getCarSelectLayout();
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;
          const { bX, bY, bW, bH, chips, btnBack, btnConfirm } = L;

          // Clique no botão VOLTAR
          if (btnBack && click.x >= btnBack.x && click.x <= btnBack.x + btnBack.w &&
              click.y >= btnBack.y && click.y <= btnBack.y + btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.fadeTransition((this.gameMode === 'QUICK_RACE' || this.gameMode === 'TIME_TRIAL') ? 'TRACK_SELECT' : (this.customChampionship ? 'CUSTOM_SCHEDULE_SELECT' : 'DIFFICULTY_SELECT'));
            this.input.clearPulses();
            return;
          }

          // Clique no botão ESCOLHER COR (Avança para a Etapa de Seleção de Cor!)
          if (btnConfirm && click.x >= btnConfirm.x && click.x <= btnConfirm.x + btnConfirm.w &&
              click.y >= btnConfirm.y && click.y <= btnConfirm.y + btnConfirm.h) {
            this.audio.playBeep(523, 0.12);
            this.fadeTransition('COLOR_SELECT');
            this.input.clearPulses();
            return;
          }

          // Clique direto em qualquer um dos 20 chips de carros da grade
          if (chips) {
            for (let c = 0; c < chips.length; c++) {
              const chip = chips[c];
              if (click.x >= chip.x && click.x <= chip.x + chip.w &&
                  click.y >= chip.y && click.y <= chip.y + chip.h) {
                if (this.selectedCarIndex !== chip.i) {
                  this.selectedCarIndex = chip.i;
                  this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
                  this.audio.playBeep(440, 0.05);
                }
                this.input.clearPulses();
                return;
              }
            }
          }

          // Setas laterais de troca de carro
          if (click.x < bX + 26 && click.y >= bY - 10 && click.y <= bY + bH + 10) {
            this.input.justPressedLeft = true;
            this.input.justPressedEnter = false;
          } else if (click.x > bX + bW - 26 && click.y >= bY - 10 && click.y <= bY + bH + 10) {
            this.input.justPressedRight = true;
            this.input.justPressedEnter = false;
          }
        }

        if (this.input.justPressedLeft) {
          this.audio.playBeep(330, 0.06);
          this.selectedCarIndex = (this.selectedCarIndex - 1 + CAR_MODELS.length) % CAR_MODELS.length;
          this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
        }
        if (this.input.justPressedRight) {
          this.audio.playBeep(330, 0.06);
          this.selectedCarIndex = (this.selectedCarIndex + 1) % CAR_MODELS.length;
          this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
        }
        if (this.input.justPressedUp || this.input.justPressedDown) {
          this.audio.playBeep(330, 0.06);
          // Salta 10 posições entre a 1ª e 2ª fileira de carros
          this.selectedCarIndex = (this.selectedCarIndex + 10) % CAR_MODELS.length;
          this.colorIndex = MODEL_DEFAULT_COLOR[CAR_MODELS[this.selectedCarIndex].id] || 0;
        }

        if (this.input.justPressedEnter) {
          this.audio.playBeep(523, 0.12);
          this.state = 'COLOR_SELECT';
          this.input.clearPulses();
          return;
        }
        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.fadeTransition((this.gameMode === 'QUICK_RACE' || this.gameMode === 'TIME_TRIAL') ? 'TRACK_SELECT' : (this.customChampionship ? 'CUSTOM_SCHEDULE_SELECT' : 'DIFFICULTY_SELECT'));
        }
        this.input.clearPulses();
        return;
      }

      // ========================================================
      // ETAPA 2 : SELEÇÃO DE COR DO CARRO (CONTROLE, TECLADO OU TOQUE)
      // ========================================================
      if (this.state === 'COLOR_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getColorSelectLayout();
        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;
          const { bX, bY, bW, bH, sw, btnBack, btnConfirm } = L;

          // Clique no botão VOLTAR AO CARRO
          if (btnBack && click.x >= btnBack.x && click.x <= btnBack.x + btnBack.w &&
              click.y >= btnBack.y && click.y <= btnBack.y + btnBack.h) {
            this.audio.playBeep(330, 0.06);
            this.fadeTransition('CAR_SELECT');
            this.input.clearPulses();
            return;
          }

          // Clique no botão NORMAL / ESPELHO
          if (L.btnMirror && click.x >= L.btnMirror.x && click.x <= L.btnMirror.x + L.btnMirror.w &&
              click.y >= L.btnMirror.y && click.y <= L.btnMirror.y + L.btnMirror.h) {
            this.mirrorTrack = !this.mirrorTrack;
            this.loadTrack(this.trackIndex);
            this.audio.playBeep(500, 0.07);
          }

          // Clique no botão CONFIRMAR COR (Avança para Digitação do Nome do Piloto)
          if (btnConfirm && click.x >= btnConfirm.x && click.x <= btnConfirm.x + btnConfirm.w &&
              click.y >= btnConfirm.y && click.y <= btnConfirm.y + btnConfirm.h) {
            this.audio.playBeep(523, 0.12);
            this.fadeTransition('NAME_INPUT');
            if (this.nameWrapper) this.nameWrapper.classList.add('show');
            if (this.nameInput) {
              this.nameInput.value = this.playerName || 'JOGADOR';
              setTimeout(() => { try { this.nameInput.focus(); this.nameInput.select(); } catch (_) {} }, 40);
            }
            this.input.clearPulses();
            return;
          }

          // Clique direto nas 10 amostras circulares de cores
          let clickedSwatch = false;
          if (sw) {
            for (let k = 0; k < sw.length; k++) {
              const s = sw[k];
              if (Math.hypot(click.x - s.x, click.y - s.y) <= Math.max(s.r + 7, 14)) {
                if (this.colorIndex !== s.i) {
                  this.colorIndex = s.i;
                  this.audio.playBeep(480, 0.05);
                }
                clickedSwatch = true;
                break;
              }
            }

            // Toque próximo a qualquer amostra nas 2 fileiras de cores
            if (!clickedSwatch && sw.length > 0) {
              let bestIdx = -1, bestDist = 18;
              for (let k = 0; k < sw.length; k++) {
                const d = Math.hypot(click.x - sw[k].x, click.y - sw[k].y);
                if (d < bestDist) {
                  bestDist = d;
                  bestIdx = sw[k].i;
                }
              }
              if (bestIdx >= 0) {
                this.colorIndex = bestIdx;
                this.audio.playBeep(480, 0.05);
                clickedSwatch = true;
              }
            }
          }

          // Toque no lado esquerdo ou direito do painel para navegar nas cores
          if (!clickedSwatch) {
            if (click.x < bX + 32 && click.y >= bY && click.y <= bY + bH) {
              this.input.justPressedLeft = true;
            } else if (click.x > bX + bW - 32 && click.y >= bY && click.y <= bY + bH) {
              this.input.justPressedRight = true;
            }
          }
        }

        // Navegação de Cores via Controle (D-pad / Analógico) ou Teclado (4 Setas / W A S D)
        if (this.input.justPressedLeft) {
          this.audio.playBeep(440, 0.05);
          this.colorIndex = (this.colorIndex - 1 + CAR_COLORS.length) % CAR_COLORS.length;
          this.colorConfirmReady = false;
        }
        if (this.input.justPressedRight) {
          this.audio.playBeep(440, 0.05);
          this.colorIndex = (this.colorIndex + 1) % CAR_COLORS.length;
          this.colorConfirmReady = false;
        }
        if (this.input.justPressedUp) {
          this.audio.playBeep(440, 0.05);
          this.colorIndex = (this.colorIndex - 10 + CAR_COLORS.length) % CAR_COLORS.length;
          this.colorConfirmReady = false;
        }
        if (this.input.justPressedDown) {
          this.audio.playBeep(440, 0.05);
          this.colorIndex = (this.colorIndex + 10) % CAR_COLORS.length;
          this.colorConfirmReady = false;
        }
        if (this.input.justPressedColor) {
          this.audio.playBeep(440, 0.05);
          this.colorIndex = (this.colorIndex + 1) % CAR_COLORS.length;
          this.colorConfirmReady = false;
        }
        if (this.input.lastDigit !== null && this.input.lastDigit !== undefined) {
          const d = this.input.lastDigit;
          const targetColor = (d === 0) ? 9 : (d - 1);
          if (targetColor >= 0 && targetColor < CAR_COLORS.length) {
            this.colorIndex = targetColor;
            this.colorConfirmReady = false;
            this.audio.playBeep(480, 0.05);
          }
        }

        if (this.input.justPressedEnter) {
          if (!this.colorConfirmReady) {
            this.colorConfirmReady = true;
            this.audio.playBeep(587, 0.08);
            this.input.clearPulses();
            return;
          }
          this.colorConfirmReady = false;
          this.audio.playBeep(523, 0.12);
          this.state = 'NAME_INPUT';
          if (this.nameWrapper) this.nameWrapper.classList.add('show');
          if (this.nameInput) {
            this.nameInput.value = this.playerName || 'JOGADOR';
            setTimeout(() => { try { this.nameInput.focus(); this.nameInput.select(); } catch (_) {} }, 40);
          }
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.fadeTransition('CAR_SELECT');
          this.input.clearPulses();
          return;
        }

        this.input.clearPulses();
        return;
      }

      if (this.state === 'NAME_INPUT') {
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        if (this.nameWrapper && !this.nameWrapper.classList.contains('show')) {
          this.nameWrapper.classList.add('show');
        }

        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;
          const touchSafe = this.input.touchControlsVisible;
          const boxW = touchSafe ? 228 : 260;
          const boxH = touchSafe ? 132 : 144;
          const boxX = INTERNAL_WIDTH / 2 - boxW / 2;
          const boxY = touchSafe ? 34 : 38;
          const btnW = touchSafe ? 88 : 100;
          const btnH = touchSafe ? 18 : 20;
          const btnY = boxY + boxH - (touchSafe ? 24 : 26);
          const btnBack = { x: boxX + 12, y: btnY, w: btnW, h: btnH };
          const btnConfirm = { x: boxX + boxW - 12 - btnW, y: btnY, w: btnW, h: btnH };

          if (click.x >= btnBack.x && click.x <= btnBack.x + btnBack.w &&
              click.y >= btnBack.y && click.y <= btnBack.y + btnBack.h) {
            if (this.nameWrapper) this.nameWrapper.classList.remove('show');
            if (this.nameInput) this.nameInput.blur();
            this.audio.playBeep(330, 0.06);
            this.fadeTransition('COLOR_SELECT');
            this.input.clearPulses();
            return;
          }

          if (click.x >= btnConfirm.x && click.x <= btnConfirm.x + btnConfirm.w &&
              click.y >= btnConfirm.y && click.y <= btnConfirm.y + btnConfirm.h) {
            this.confirmName();
            return;
          }
        }

        if (this.input.justPressedEnter) {
          this.input.justPressedEnter = false;
          this.confirmName();
          return;
        }
        if (this.input.justPressedEsc) {
          if (this.nameWrapper) this.nameWrapper.classList.remove('show');
          if (this.nameInput) this.nameInput.blur();
          this.audio.playBeep(330, 0.06);
          this.state = 'COLOR_SELECT';
          this.input.clearPulses();
          return;
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'RACE_SETUP') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        if (this.setupCooldown > 0) {
          this.setupCooldown -= dt;
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = false;
        }
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const L = this.getSetupLayout();
        let clickedInteractive = false;
        if (this.input.lastCanvasClick && this.setupCooldown <= 0) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          // Seleção de Horário (DIA / TARDE / NOITE)
          for (let k = 0; k < L.timeBtns.length; k++) {
            const b = L.timeBtns[k];
            if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
              const curParts = this._getEnvParts(this.envCond);
              this.setEnvCond(this._buildEnvId(b.id, curParts.weather));
              this.setupGroup = 1;
              this.audio.playBeep(440, 0.06);
              clickedInteractive = true;
              break;
            }
          }

          // Seleção de Clima (LIMPO / CHUVA / NEVE)
          if (!clickedInteractive) {
            for (let k = 0; k < L.weatherBtns.length; k++) {
              const b = L.weatherBtns[k];
              if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
                const curParts = this._getEnvParts(this.envCond);
                const nextTime = (curParts.time === 'DINAMICO') ? 'DIA' : curParts.time;
                this.setEnvCond(this._buildEnvId(nextTime, b.id));
                this.setupGroup = 3;
                this.audio.playBeep(440, 0.06);
                clickedInteractive = true;
                break;
              }
            }
          }

          // Botão Modo Dinâmico (Horário + Clima)
          if (!clickedInteractive && L.dynBtn) {
            const db = L.dynBtn;
            if (click.x >= db.x && click.x <= db.x + db.w && click.y >= db.y && click.y <= db.y + db.h) {
              this.setEnvCond(this.envCond === 'DINAMICO' ? 'DIA' : 'DINAMICO');
              this.setupGroup = 3;
              this.audio.playBeep(480, 0.07);
              clickedInteractive = true;
            }
          }

          // Deck Toca-Fitas K7 (ANT / PRÓX)
          if (!clickedInteractive && L.k7Box) {
            const hitBox = (btn) => btn && click.x >= btn.x && click.x <= btn.x + btn.w && click.y >= btn.y && click.y <= btn.y + btn.h;
            let k7Step = 0;
            if (hitBox(L.k7PrevBtn)) k7Step = -1;
            else if (hitBox(L.k7NextBtn)) k7Step = 1;
            else if (hitBox(L.k7Box)) k7Step = (click.x < L.k7Box.x + L.k7Box.w / 2) ? -1 : 1;
            if (k7Step !== 0) {
              this.songIndex = (this.songIndex + k7Step + SONGS.length) % SONGS.length;
              this.setupGroup = 3;
              this.audio.stopTitleMusic();
              this.audio.musicPlaying = true;
              if (this.audio && typeof this.audio.setSong === 'function') {
                this.audio.setSong(this.songIndex);
              }
              this.audio.playBeep(523, 0.08);
              clickedInteractive = true;
            }
          }

          // Botão Voltar
          if (!clickedInteractive && L.btnBack) {
            const b = L.btnBack;
            if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
              this.audio.playBeep(330, 0.06);
              this.state = 'NAME_INPUT';
              if (this.nameWrapper) this.nameWrapper.classList.add('show');
              if (this.nameInput) {
                this.nameInput.value = this.playerName || 'JOGADOR';
                setTimeout(() => { try { this.nameInput.focus(); } catch (_) {} }, 40);
              }
              this.audio.musicPlaying = false;
              this.audio.playTitleMusic();
              this.input.clearPulses();
              return;
            }
          }

          // Botão Modo Espelho (apenas fora do Campeonato)
          if (!clickedInteractive && L.mirrorBtn) {
            const b = L.mirrorBtn;
            if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
              this.mirrorTrack = !this.mirrorTrack;
              this.loadTrack(this.trackIndex);
              this.audio.playBeep(500, 0.07);
              clickedInteractive = true;
            }
          }

          // Botão Qualy (1 Volta Lançada)
          if (!clickedInteractive && L.qualyBtn) {
            const b = L.qualyBtn;
            if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
              this.audio.playBeep(587, 0.14);
              this.startQualySession();
              this.input.clearPulses();
              return;
            }
          }

          // Botão Confirmar / Iniciar Corrida
          if (!clickedInteractive && L.startBtn) {
            const b = L.startBtn;
            if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
              this.audio.playBeep(659, 0.18);
              this.startRaceCountdown();
              this.input.clearPulses();
              return;
            }
          }
          // Qualquer toque/clique fora dos botoes nao deve disparar a largada
          this.input.justPressedEnter = false;
        }

        if (this.input.justPressedUp) {
          if (this.setupGroup > 0) this.setupGroup--;
          this.audio.playBeep(380, 0.04);
        }
        if (this.input.justPressedDown) {
          if (this.setupGroup < 4) {
            this.setupGroup++;
            if (this.setupGroup === 4) {
              if (this.setupActionIdx === undefined) this.setupActionIdx = 2;
              if (!L.qualyBtn && this.setupActionIdx === 1) this.setupActionIdx = 2;
            }
          }
          this.audio.playBeep(380, 0.04);
        }
        if (this.input.justPressedLeft || this.input.justPressedRight) {
          const dir = this.input.justPressedRight ? 1 : -1;
          if (this.setupGroup === 0) {
            const tList = ['DIA', 'TARDE', 'NOITE'];
            const curParts = this._getEnvParts(this.envCond);
            const tIdx = Math.max(0, tList.indexOf(curParts.time === 'DINAMICO' ? 'DIA' : curParts.time));
            const nextTime = tList[(tIdx + dir + tList.length) % tList.length];
            this.setEnvCond(this._buildEnvId(nextTime, curParts.weather));
            this.audio.playBeep(330, 0.05);
          } else if (this.setupGroup === 1) {
            const wList = ['LIMPO', 'CHUVA', 'NEVE'];
            const curParts = this._getEnvParts(this.envCond);
            const nextTime = (curParts.time === 'DINAMICO') ? 'DIA' : curParts.time;
            const wIdx = Math.max(0, wList.indexOf(curParts.weather));
            const nextW = wList[(wIdx + dir + wList.length) % wList.length];
            this.setEnvCond(this._buildEnvId(nextTime, nextW));
            this.audio.playBeep(330, 0.05);
          } else if (this.setupGroup === 2) {
            this.setEnvCond(this.envCond === 'DINAMICO' ? 'DIA' : 'DINAMICO');
            this.audio.playBeep(440, 0.06);
          } else if (this.setupGroup === 3) {
            this.songIndex = (this.songIndex + dir + SONGS.length) % SONGS.length;
            this.audio.stopTitleMusic();
            this.audio.musicPlaying = true;
            if (this.audio && typeof this.audio.setSong === 'function') {
              this.audio.setSong(this.songIndex);
            }
            this.audio.playBeep(330, 0.05);
          } else {
            const opts = L.qualyBtn ? [0, 1, 2] : [0, 2];
            const pos = Math.max(0, opts.indexOf(this.setupActionIdx !== undefined ? this.setupActionIdx : 2));
            this.setupActionIdx = opts[(pos + dir + opts.length) % opts.length];
            this.audio.playBeep(330, 0.05);
          }
        }

        if (this.input.justPressedEnter && this.setupCooldown <= 0) {
          if (this.setupGroup === 0) {
            this.setupGroup = 1;
            this.audio.playBeep(440, 0.08);
            this.input.clearPulses();
            return;
          }
          if (this.setupGroup === 1) {
            this.setupGroup = 3;
            this.audio.playBeep(440, 0.08);
            this.input.clearPulses();
            return;
          }
          if (this.setupGroup === 2) {
            this.setEnvCond('DINAMICO');
            this.setupGroup = 3;
            this.audio.playBeep(480, 0.08);
            this.input.clearPulses();
            return;
          }
          if (this.setupGroup === 3) {
            // Confirma a música no K7 e passa o foco para Confirmar (botão 2)
            this.setupGroup = 4;
            this.setupActionIdx = 2;
            this.audio.playBeep(440, 0.08);
            this.input.clearPulses();
            return;
          }
          // 3º Enter/Botão A (nos botões de ação): executa o botão focado
          const act = (this.setupActionIdx !== undefined) ? this.setupActionIdx : 2;
          if (act === 0) {
            this.audio.playBeep(330, 0.06);
            this.state = 'NAME_INPUT';
            if (this.nameWrapper) this.nameWrapper.classList.add('show');
            if (this.nameInput) {
              this.nameInput.value = this.playerName || 'JOGADOR';
              setTimeout(() => { try { this.nameInput.focus(); } catch (_) {} }, 40);
            }
            this.audio.musicPlaying = false;
            this.audio.playTitleMusic();
            this.input.clearPulses();
            return;
          }
          if (act === 1 && L.qualyBtn) {
            this.audio.playBeep(587, 0.14);
            this.startQualySession();
            this.input.clearPulses();
            return;
          }
          this.audio.playBeep(659, 0.18);
          this.startRaceCountdown();
          this.input.clearPulses();
          return;
        }
        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          this.state = 'NAME_INPUT';
          if (this.nameWrapper) this.nameWrapper.classList.add('show');
          if (this.nameInput) {
            this.nameInput.value = this.playerName || 'JOGADOR';
            setTimeout(() => { try { this.nameInput.focus(); } catch (_) {} }, 40);
          }
          this.audio.musicPlaying = false;
          this.audio.playTitleMusic();
          this.input.clearPulses();
          return;
        }
        this.input.clearPulses();
        return;
      }
      if (this.input.justPressedEsc) {
        if (this.state === 'RACING') {
          this.pauseGame();
          this.input.clearPulses();
          return;
        } else if (this.state === 'PAUSED') {
          this.handlePauseBackKey();
          this.input.clearPulses();
          return;
        } else if (this.state === 'RESUME_COUNTDOWN') {
          this.pauseGame();
          this.input.clearPulses();
          return;
        }
      }

      if (this.state === 'PAUSED') {
        this.audio.silenceEffects();

        // 1. DIÁLOGO MODAL ATIVO
        if (this.pauseDialog) {
          const isExit = (this.pauseDialog === 'CONFIRM_EXIT');
          const isCamp = (this.gameMode === 'CHAMPIONSHIP');
          const numOptions = isExit ? (isCamp ? 3 : 2) : 2;

          if (this.input.lastCanvasClick) {
            const click = this.input.lastCanvasClick;
            this.input.lastCanvasClick = null;
            const cx = INTERNAL_WIDTH / 2;
            const cy = INTERNAL_HEIGHT / 2;
            const dlgW = isExit ? 232 : 220;
            const dlgH = isExit ? (isCamp ? 108 : 88) : 88;
            const dlgX = Math.round(cx - dlgW / 2);
            const dlgY = Math.round(cy - dlgH / 2);
            const btnW = dlgW - 28;
            const btnH = 17;
            const btnX = Math.round(cx - btnW / 2);
            const startY = dlgY + (isExit ? 40 : 44);
            const gapY = 20;

            for (let i = 0; i < numOptions; i++) {
              const bY = startY + i * gapY;
              if (click.x >= btnX && click.x <= btnX + btnW && click.y >= bY && click.y <= bY + btnH) {
                this.executePauseDialogAction(this.pauseDialog, i);
                this.input.clearPulses();
                return;
              }
            }
          }

          if (this.input.justPressedUp) {
            this.pauseDialogIndex = (this.pauseDialogIndex - 1 + numOptions) % numOptions;
            this.audio.playBeep(440, 0.05);
          }
          if (this.input.justPressedDown) {
            this.pauseDialogIndex = (this.pauseDialogIndex + 1) % numOptions;
            this.audio.playBeep(440, 0.05);
          }
          if (this.input.justPressedEnter) {
            this.executePauseDialogAction(this.pauseDialog, this.pauseDialogIndex);
            this.input.clearPulses();
            return;
          }
          if (this.input.justPressedEsc) {
            this.pauseDialog = null;
            this.audio.playBeep(330, 0.06);
            this.input.clearPulses();
            return;
          }

          this.input.clearPulses();
          return;
        }

        // 2. MENU PRINCIPAL DE PAUSA
        const touchSafe = this.input.touchControlsVisible;
        const pW = touchSafe ? 226 : 242;
        const pH = 126;
        const pX = Math.round(INTERNAL_WIDTH / 2 - pW / 2);
        const pY = 34;
        const btnW = pW - 28;
        const btnH = 17;
        const btnX = Math.round(INTERNAL_WIDTH / 2 - btnW / 2);
        const startY = pY + 28;
        const gapY = 21;

        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          if (click.x >= INTERNAL_WIDTH - 38 && click.y <= 38) {
            this.executePauseMenuAction(2);
            this.input.clearPulses();
            return;
          }

          let clickedIndex = -1;
          for (let i = 0; i < 4; i++) {
            const bY = startY + i * gapY;
            if (click.x >= btnX && click.x <= btnX + btnW && click.y >= bY && click.y <= bY + btnH) {
              clickedIndex = i;
              break;
            }
          }

          if (clickedIndex !== -1) {
            this.pauseMenuIndex = clickedIndex;
            this.executePauseMenuAction(clickedIndex);
            this.input.clearPulses();
            return;
          }
        }

        if (this.input.justPressedUp) {
          this.pauseMenuIndex = (this.pauseMenuIndex - 1 + 4) % 4;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedDown) {
          this.pauseMenuIndex = (this.pauseMenuIndex + 1) % 4;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedEnter) {
          this.executePauseMenuAction(this.pauseMenuIndex);
          this.input.clearPulses();
          return;
        }
        if (this.input.justPressedEsc) {
          this.triggerResumeCountdown();
          this.input.clearPulses();
          return;
        }

        this.input.clearPulses();
        return;
      }

      if (this.state === 'RESUME_COUNTDOWN') {
        this.audio.silenceEffects();
        this.resumeCountdown -= dt;
        const currentInt = Math.ceil(this.resumeCountdown);
        if (currentInt !== this.lastResumeInt && currentInt >= 1 && currentInt <= 3) {
          this.lastResumeInt = currentInt;
          if (this.audio) this.audio.playCountdownBeep(false);
        }
        if (this.resumeCountdown <= 0) {
          if (this.audio) this.audio.playCountdownBeep(true);
          this.state = 'RACING';
        }
        if (this.input.justPressedEsc) {
          this.pauseGame();
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'SLOT_SELECT') {
        if (this.nameWrapper) this.nameWrapper.classList.remove('show');
        this.audio.silenceEffects();
        this.menuCameraZ = this.wrapZ(this.menuCameraZ + 850 * dt);
        this.cameraRoll = 0;
        this.shake = 0;
        this.updateSkyScroll(dt);
        this.updateEnv(dt);

        const slots = SaveManager.getAllSlots();
        const cx = INTERNAL_WIDTH / 2;
        const cy = INTERNAL_HEIGHT / 2;

        // Modal de Exclusão
        if (this.slotDeleteConfirm !== null) {
          const slotNum = this.slotDeleteConfirm;
          if (this.input.lastCanvasClick) {
            const click = this.input.lastCanvasClick;
            this.input.lastCanvasClick = null;
            const mY = Math.round(cy - 75 / 2);
            if (click.x >= cx - 88 && click.x <= cx - 8 && click.y >= mY + 44 && click.y <= mY + 62) {
              SaveManager.deleteSlot(slotNum);
              this.slotDeleteConfirm = null;
              this.audio.playBeep(330, 0.1);
              this.input.clearPulses();
              return;
            }
            if (click.x >= cx + 8 && click.x <= cx + 88 && click.y >= mY + 44 && click.y <= mY + 62) {
              this.slotDeleteConfirm = null;
              this.audio.playBeep(440, 0.06);
              this.input.clearPulses();
              return;
            }
          }
          if (this.input.justPressedEsc) {
            this.slotDeleteConfirm = null;
            this.audio.playBeep(330, 0.06);
          }
          this.input.clearPulses();
          return;
        }

        // Modal de Substituição
        if (this.slotOverwriteConfirm !== null) {
          const slotNum = this.slotOverwriteConfirm;
          if (this.input.lastCanvasClick) {
            const click = this.input.lastCanvasClick;
            this.input.lastCanvasClick = null;
            const mY = Math.round(cy - 75 / 2);
            if (click.x >= cx - 92 && click.x <= cx - 6 && click.y >= mY + 44 && click.y <= mY + 62) {
              SaveManager.deleteSlot(slotNum);
              this.slotOverwriteConfirm = null;
              this.audio.playBeep(523, 0.12);
              this.startNewChampionshipInSlot(slotNum);
              this.input.clearPulses();
              return;
            }
            if (click.x >= cx + 6 && click.x <= cx + 92 && click.y >= mY + 44 && click.y <= mY + 62) {
              this.slotOverwriteConfirm = null;
              this.audio.playBeep(330, 0.06);
              this.input.clearPulses();
              return;
            }
          }
          if (this.input.justPressedEsc) {
            this.slotOverwriteConfirm = null;
            this.audio.playBeep(330, 0.06);
          }
          this.input.clearPulses();
          return;
        }

        // Tela de seleção normal
        const cardW = 280;
        const cardH = 39;
        const cardX = Math.round(cx - cardW / 2);
        const startY = 38;
        const gapY = 44;

        if (this.input.lastCanvasClick) {
          const click = this.input.lastCanvasClick;
          this.input.lastCanvasClick = null;

          // Botão VOLTAR
          if (click.x >= cx - 45 && click.x <= cx + 45 && click.y >= 176 && click.y <= 198) {
            this.audio.playBeep(330, 0.06);
            if (this.slotSelectMode === 'NEW') {
              this.fadeTransition('DIFFICULTY_SELECT');
            } else {
              this.fadeTransition('MENU');
            }
            this.input.clearPulses();
            return;
          }

          // Checar toque nos cards
          for (let i = 0; i < 3; i++) {
            const slotNum = i + 1;
            const slotData = slots[i];
            const cY = startY + i * gapY;

            // Botão Excluir à direita
            if (this.slotSelectMode === 'CONTINUE' && slotData && click.x >= cardX + cardW - 32 && click.x <= cardX + cardW - 4 && click.y >= cY + 4 && click.y <= cY + cardH - 4) {
              this.slotDeleteConfirm = slotNum;
              this.audio.playBeep(300, 0.08);
              this.input.clearPulses();
              return;
            }

            // Clique no corpo do card
            if (click.x >= cardX && click.x <= cardX + cardW && click.y >= cY && click.y <= cY + cardH) {
              this.selectedSlotIndex = i;
              if (this.slotSelectMode === 'CONTINUE') {
                if (slotData) {
                  this.audio.playBeep(523, 0.12);
                  this.loadFromSave(slotData);
                } else {
                  this.audio.playBeep(220, 0.08);
                }
              } else {
                if (slotData) {
                  this.slotOverwriteConfirm = slotNum;
                  this.audio.playBeep(440, 0.08);
                } else {
                  this.audio.playBeep(523, 0.12);
                  this.startNewChampionshipInSlot(slotNum);
                }
              }
              this.input.clearPulses();
              return;
            }
          }
        }

        if (this.input.justPressedUp) {
          this.selectedSlotIndex = (this.selectedSlotIndex - 1 + 3) % 3;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedDown) {
          this.selectedSlotIndex = (this.selectedSlotIndex + 1) % 3;
          this.audio.playBeep(440, 0.05);
        }
        if (this.input.justPressedEnter) {
          const slotNum = this.selectedSlotIndex + 1;
          const slotData = slots[this.selectedSlotIndex];
          if (this.slotSelectMode === 'CONTINUE') {
            if (slotData) {
              this.audio.playBeep(523, 0.12);
              this.loadFromSave(slotData);
            } else {
              this.audio.playBeep(220, 0.08);
            }
          } else {
            if (slotData) {
              this.slotOverwriteConfirm = slotNum;
              this.audio.playBeep(440, 0.08);
            } else {
              this.audio.playBeep(523, 0.12);
              this.startNewChampionshipInSlot(slotNum);
            }
          }
          this.input.clearPulses();
          return;
        }

        if (this.input.justPressedEsc) {
          this.audio.playBeep(330, 0.06);
          if (this.slotSelectMode === 'NEW') {
            this.fadeTransition('DIFFICULTY_SELECT');
          } else {
            this.fadeTransition('MENU');
          }
          this.input.clearPulses();
          return;
        }

        this.input.clearPulses();
        return;
      }

      if (this.state === 'RACE_TIMES') {
        this.audio.silenceEffects();
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(440, 0.1);
          this.fadeTransition('RACE_RESULT');
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'RACE_RESULT') {
        this.audio.silenceEffects();
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(440, 0.1);
          if (this.isOnlineRace && !this.onlineChampMode) {
            this.isOnlineRace = false;
            this.remoteCar = null;
            if (this.netplay && this.netplay.role === 'HOST') {
              this.netplay.updateMeta({ status: 'LOBBY', guestReady: false });
            }
            this.onlineSubMode = (this.netplay && this.netplay.connected) ? 'ROOM' : 'CHOICE';
            this.fadeTransition('ONLINE_LOBBY', () => {
              this.audio.musicPlaying = false;
              this.audio.playTitleMusic();
            });
          } else if (this.gameMode === 'QUICK_RACE') {
            this.fadeTransition('MENU', () => {
              this.audio.musicPlaying = false;
              this.audio.playTitleMusic();
            });
          } else {
            this.fadeTransition('CHAMPIONSHIP_STANDINGS');
          }
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'CHAMPIONSHIP_STANDINGS') {
        this.audio.silenceEffects();
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(440, 0.1);
          const hasNext = (this.seasonSchedule && this.seasonSchedule.length > 0 && this.seasonStage < this.seasonSchedule.length - 1);
          if (hasNext) {
            this.computeNextGridOrder();
            if (!this.isOnlineRace) {
              this.saveCurrentChampionship();
            }
            if (this.diffMode === 'NORMAL') {
              this.selectedUpgradeIndex = 0;
              this.fadeTransition('SEASON_UPGRADES');
            } else if (this.isOnlineRace) {
              this.finishOnlineUpgradeStep();
            } else {
              this.fadeTransition('SAVE_PROGRESS');
            }
          } else {
            this.fadeTransition('CHAMPIONSHIP_RESULT', () => {
              this.initConfetti();
            });
          }
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'SEASON_UPGRADES') {
        this.audio.silenceEffects();
        this.updateUpgrades(dt);
        return;
      }

      if (this.state === 'SAVE_PROGRESS') {
        this.audio.silenceEffects();
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(523, 0.12);
          this.seasonStage++;
          this.trackIndex = this.seasonSchedule[this.seasonStage];
          this.loadTrack(this.trackIndex);
          if (SONGS.length > 1) {
            this.songIndex = ((this.songIndex || 0) + 1) % SONGS.length;
          }
          this.setupCooldown = 0.25;
          this.setupGroup = 0;
          this.fadeTransition('RACE_SETUP');
          this.input.clearPulses();
          return;
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'CHAMPIONSHIP_RESULT') {
        this.audio.silenceEffects();
        this.updateConfetti(dt);
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(440, 0.1);
          const overall = this.cars.map(c => ({
            car: c,
            points: this.championshipPoints[c.id] || 0
          })).sort((a, b) => b.points - a.points);
          const pFinalRank = overall.findIndex(o => o.car.isPlayer) + 1;
          const isTop3 = pFinalRank <= 3;
          this.fadeTransition('ENDING_SCENE', () => {
            this.endingTimer = 0;
            this.endingRank = pFinalRank;
            this.endingFireworks = [];
            this.initConfetti();
            if (this.audio) this.audio.playEndingMusic(isTop3);
          });
        }
        this.input.clearPulses();
        return;
      }

      if (this.state === 'ENDING_SCENE') {
        this.audio.silenceEffects();
        this.endingTimer += dt;
        this.updateConfetti(dt);
        this.updateEndingFireworks(dt);
        if (this.input.lastCanvasClick) {
          this.input.lastCanvasClick = null;
          this.input.justPressedEnter = true;
        }
        if (this.input.justPressedEnter) {
          this.audio.playBeep(440, 0.1);
          if (this.audio) {
            this.audio.stopEndingMusic();
            this.audio.playTitleMusic();
          }
          this.championshipPoints.fill(0);
          this.initSeasonRoster();
          if (this.isOnlineRace) {
            this.isOnlineRace = false;
            this.onlineChampMode = false;
            this.remoteCar = null;
            if (this.netplay && this.netplay.role === 'HOST') {
              this.netplay.updateMeta({ status: 'LOBBY', seasonStage: 0, guestReady: false });
            }
            this.onlineSubMode = (this.netplay && this.netplay.connected) ? 'ROOM' : 'CHOICE';
            this.fadeTransition('ONLINE_LOBBY');
          } else {
            this.loadTrack(this.getMenuBgTrackIndex());
            this.fadeTransition('MENU');
          }
        }
        this.input.clearPulses();
        return;
      }

      // --- LARGADA ESTILO F1 (TODOS PARADOS NO GRID) ---
      if (this.state === 'COUNTDOWN') {
        for (let i = 0; i < this.cars.length; i++) {
          this.cars[i].speed = 0;
        }

        this.countdown -= dt;
        if (this.countdown > 2.7) {
          if (this.startLightsStage !== 1) {
            this.startLightsStage = 1;
            this.audio.playBeep(440, 0.15);
          }
        } else if (this.countdown > 1.8) {
          if (this.startLightsStage !== 2) {
            this.startLightsStage = 2;
            this.audio.playBeep(440, 0.15);
          }
        } else if (this.countdown > 0.9) {
          if (this.startLightsStage !== 3) {
            this.startLightsStage = 3;
            this.audio.playBeep(440, 0.15);
          }
        } else if (this.countdown > 0) {
          if (this.startLightsStage !== 4) {
            this.startLightsStage = 4;
            this.audio.playBeep(440, 0.15);
          }
        } else {
          if (this.isOnlineRace && this.netplay && this.netplay.role === 'GUEST' && !this.netplay.raceGoReceived) {
            this.onlineWaitGoTimer = (this.onlineWaitGoTimer || 0) + dt;
            if (this.onlineWaitGoTimer < 1.5) {
              this.countdown = 0.01;
              this.updateEnv(dt);
              return;
            }
          }
          if (this.isOnlineRace && this.netplay && this.netplay.role === 'HOST') {
            this.netplay.sendRaceGo();
          }
          this.startLightsStage = 5; // LUZES VERDES: LARGADA IMEDIATA!
          this.greenLightsTimer = 0.85;
          this.audio.playBeep(880, 0.35);
          this.state = 'RACING';
        }

        this.updateEnv(dt);
        this.audio.updateEngineRpm(1200, false, false);
        this.input.clearPulses();
        return;
      }

      // --- CORRIDA EM ANDAMENTO ---
      this.updateSkyScroll(dt);

      // Clima dinâmico na volta 2+ e contagem de ultrapassagens
      if (this.state === 'RACING' && this.player && !this.finishingRace) {
        if (this.dynamicWeather && !this.dynamicWeatherTriggered && this.player.laps >= 1) {
          this.dynamicWeatherTriggered = true;
          if (this.envTarget && this.envTarget.s) {
            if (this.dynamicWeather === 'RAIN') {
              this.envTarget.s.rain = 0.75;
              this.envTarget.s.wet = 0.85;
              if (this.radio) this.radio.speak('Atenção: chuva chegando na pista!', true);
            } else if (this.dynamicWeather === 'DUSK') {
              this.envTarget.s.dusk = 0.85;
              if (this.radio) this.radio.speak('Entardecer rápido na pista!', false);
            }
          }
        }
        const rankedNow = this.getRankedCars();
        const curRank = rankedNow.findIndex(c => c.isPlayer) + 1;
        if (curRank > 0 && curRank < this.prevPlayerRank) {
          this.overtakesCount += (this.prevPlayerRank - curRank);
        }
        if (curRank > 0) this.prevPlayerRank = curRank;
        if (this.player.speed > (this.maxSpeedReached || 0)) this.maxSpeedReached = this.player.speed;
        if (this.player.slipstreamIntensity > 0.12) this.slipstreamTime = (this.slipstreamTime || 0) + dt;

        // Bandeira Azul: detecta retardatário (1+ volta atrás) logo à frente do jogador
        this.blueFlagActive = false;
        if (!this.isQualifying && this.track && this.track.totalLength > 0) {
          const lapThreshold = this.track.totalLength * 0.75;
          for (let bi = 0; bi < this.cars.length; bi++) {
            const c = this.cars[bi];
            if (c.isPlayer || c.eliminated || c.inPitLane) continue;
            if (c.totalDistance < this.player.totalDistance - lapThreshold) {
              const dzAhead = this.shortestDeltaZ(c.z, this.player.z);
              if (dzAhead > 0 && dzAhead < 1800) {
                this.blueFlagActive = true;
                break;
              }
            }
          }
        }

        // Pit Lane estilo Top Gear 1 (fechado na volta 1; corredor largo à direita ou esquerda; obrigatório ir até a saída normal)
        const curPitSeg = this.findSegment(this.player.z);
        const ps = (curPitSeg && curPitSeg.pitSide) ? curPitSeg.pitSide : 1;
        const pxSide = this.player.x * ps;
        const pitOpenForPlayer = (this.player.laps >= 1);

        // Entrada exclusiva pós-1ª volta e somente pela margem verde indicada no chão (pitEntry)
        if (
          !this.player.pitEntered &&
          curPitSeg && curPitSeg.pitWall && !curPitSeg.pitExit &&
          (!pitOpenForPlayer || !curPitSeg.pitEntry || this.player.pitUsedLap === this.player.laps) &&
          pxSide > 0.96
        ) {
          this.player.x = ps * 0.95;
          if (curPitSeg.pitBarrier || (!pitOpenForPlayer && curPitSeg.pitEntry)) {
            this.player.bumpVelX = -ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.30);
            this.player.speed = Math.max(30, this.player.speed * 0.95);
            this.shake = Math.max(this.shake, 2.2);
            if (this.player.speed > 55) {
              this.particlePool.spawn(ps * 1.03, 0.05, this.player.z - 4, -ps * 0.3, -0.3, 0.2, '#FFD700');
            }
          }
        }

        // Uma vez dentro do Pit Lane, não pode sair para a pista antes da saída normal (pitExit)
        if (this.player.pitEntered && curPitSeg && curPitSeg.pitWall && !curPitSeg.pitExit && this.player.x * ps < 1.13) {
          this.player.x = ps * 1.13;
          this.player.bumpVelX = ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.24);
          this.shake = Math.max(this.shake, 1.8);
        }

        const inPitCorridor = !!(
          pitOpenForPlayer &&
          this.player.pitUsedLap !== this.player.laps &&
          curPitSeg && curPitSeg.pitWall &&
          (this.player.x * ps) >= 1.06 && (this.player.x * ps) <= 2.24
        );

        // Barreira de piquetes + guardrail entre a pista principal e o Pit Lane
        if (curPitSeg && (curPitSeg.pitBarrier || (!pitOpenForPlayer && curPitSeg.pitEntry)) && (this.player.x * ps) >= 0.96 && (this.player.x * ps) <= 1.12) {
          if (this.player.inPitLane || this.player.pitEntered) {
            this.player.x = ps * 1.13;
            this.player.bumpVelX = ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.24);
          } else {
            this.player.x = ps * 0.95;
            this.player.bumpVelX = -ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.30);
          }
          this.player.speed = Math.max(30, this.player.speed * 0.95);
          this.shake = Math.max(this.shake, 2.2);
        }

        if (inPitCorridor) {
          this.player.inPitLane = true;
          this.player.pitEntered = true;
          this.player.isNitro = false;
          this.player.nitroTimer = 0;
          this.player.nitroDecayTimer = 0;
          this.player.speed = Math.min(this.player.speed, 140);
          this.player.pitTimer = (this.player.pitTimer || 0) + dt;
          this.pitProgress = Math.min(1, this.player.pitTimer / 3.8);
          const pitMaxX = curPitSeg.pitExit ? Math.max(1.06, 2.16 - 1.10 * (curPitSeg.pitExitT1 || 0)) : 2.16;
          if (this.player.x * ps > pitMaxX) {
            this.player.x = ps * pitMaxX;
            this.player.bumpVelX = -ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.22);
            this.shake = Math.max(this.shake, 1.6);
          }
        } else {
          if (this.player.pitEntered && this.player.pitTimer >= 0.65) {
            this.player.nitroCharges = 3;
            this.player.pitUsedLap = this.player.laps;
            this.pitStopsCount = (this.pitStopsCount || 0) + 1;
            const exitBoost = Math.round(this.getEffectiveMaxSpeed(this.player) * 0.92);
            this.player.speed = Math.max(this.player.speed, exitBoost);
            if (this.audio) this.audio.playBeep(784, 0.2);
            if (this.radio) this.radio.speak('Pit Stop concluído! Nitro 100% na saída!', false);
          }
          this.player.inPitLane = false;
          this.player.pitEntered = false;
          this.player.pitTimer = 0;
          this.pitProgress = 0;
        }

        // Colisão física universal com a mureta externa do Pit Lane (garagens + diagonal de saída) em todas as pistas
        if (curPitSeg && curPitSeg.pitWall) {
          const wallDist = curPitSeg.pitExit ? (2.26 - 1.10 * (curPitSeg.pitExitT1 || 0)) : 2.26;
          const wallLimit = Math.max(1.06, wallDist - 0.10);
          if ((this.player.x * ps) > wallLimit) {
            this.player.x = ps * wallLimit;
            this.player.bumpVelX = -ps * Math.max(Math.abs(this.player.bumpVelX || 0), 0.26);
            this.player.speed = Math.max(30, this.player.speed * 0.95);
            this.shake = Math.max(this.shake, 2.0);
            if (this.player.speed > 55) {
              this.particlePool.spawn(ps * wallDist, 0.05, this.player.z - 4, -ps * 0.28, -0.28, 0.18, '#FFD700');
            }
          }
        }

        // Modo Eliminação (Relógio da Guilhotina): elimina o último ativo a cada 8s após 18s iniciais até restar 1 vencedor!
        if (this.knockoutActive && !this.finishingRace) {
          if (this.knockoutCutBannerTimer > 0) this.knockoutCutBannerTimer = Math.max(0, this.knockoutCutBannerTimer - dt);
          if (this.knockoutGraceTimer > 0) {
            this.knockoutGraceTimer = Math.max(0, this.knockoutGraceTimer - dt);
          } else {
            this.knockoutTimer -= dt;
            if (this.knockoutTimer <= 0) {
              this.knockoutTimer = 8.0;
              let activeCount = 0;
              let targetElim = null;
              for (let ri = rankedNow.length - 1; ri >= 0; ri--) {
                if (!rankedNow[ri].eliminated) {
                  activeCount++;
                  if (!targetElim) targetElim = rankedNow[ri];
                }
              }
              if (targetElim && activeCount > 1) {
                targetElim.eliminated = true;
                this.knockoutLastCutName = targetElim.isPlayer ? 'VOCÊ' : (targetElim.driverCode || 'RIVAL');
                this.knockoutCutBannerTimer = 2.6;
                if (targetElim.isPlayer) {
                  if (this.radio) this.radio.speak('Você foi eliminado!', true);
                  this.audio.playBeep(180, 0.35);
                  this.finishRace();
                  return;
                } else {
                  const remaining = activeCount - 1;
                  this.audio.playBeep(260, 0.14);
                  if (remaining === 1) {
                    // Último sobrevivente venceu o modo Eliminação!
                    if (this.radio) this.radio.speak(`Vitória! ${targetElim.driverCode} eliminado — você é o único sobrevivente!`, true);
                    this.registerCarFinish(this.player, dt, 0, this.player.totalDistance);
                    this.finishingRace = true;
                    this.finishConfirmed = false;
                    this.finishElapsed = 0;
                    this.finishWaveTimer = 1.1;
                    this.preFinishShow = false;
                    this.preFinishIntensity = 1.0;
                    this.finishFadeAlpha = 0;
                    this.initFinishFireworks(1, false);
                    this.finishCamOriginZ = this.wrapZ(this.player.z - PLAYER_Z_OFFSET);
                    this.finishCameraX = this.player.x * this.getRoadWidth() * 0.65;
                    const refSegK = this.findSegment(this.player.z);
                    const refPctK = (this.player.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
                    this.finishCameraY = CAMERA_HEIGHT + ((1 - refPctK) * refSegK.p1.world.y + refPctK * refSegK.p2.world.y);
                    this.audio.playBeep(523, 0.2);
                    setTimeout(() => this.audio.playBeep(659, 0.2), 200);
                    setTimeout(() => this.audio.playBeep(880, 0.4), 400);
                  } else if (this.radio) {
                    this.radio.speak(`${targetElim.driverCode} eliminado! Restam ${remaining}!`, true);
                  }
                }
              }
            }
          }
        }
      }
      this.updateEnv(dt);
      const targetCamDepth = (this.player && this.player.isNitro && this.state === 'RACING') ? (CAMERA_DEPTH * 0.90) : CAMERA_DEPTH;
      this.currentCameraDepth += (targetCamDepth - (this.currentCameraDepth || CAMERA_DEPTH)) * Math.min(1, dt * 6);
      if (this.greenLightsTimer > 0) this.greenLightsTimer -= dt;
      if (this.state === 'RACING') {
        this.raceTimer += dt;
        if (!this.finishingRace) {
          this.currentLapTime += dt;
        }
      }
      if (this.lapBannerTimer > 0) this.lapBannerTimer -= dt;

      const p = this.player;
      const model = p.model;
      const playerSeg = this.findSegment(p.z);

      if (this.finishingRace) {
        this.finishElapsed = (this.finishElapsed || 0) + dt;

        // Desaceleração suave e alinhamento reto do carro pós-bandeirada
        p.speed = Math.max(45, p.speed * 0.990);
        p.steerAngle *= 0.88;
        p.x += (0 - p.x) * 0.02;
        p.isBraking = false;
        p.isNitro = false;

        const stepZ = p.speed * 20 * dt;
        p.z = this.wrapZ(p.z + stepZ);
        p.totalDistance += stepZ;

        this.audio.updateEngineRpm(Math.max(1200, p.speed * 20), false, false);
        this.audio.setSkid(false);
        this.audio.setSurfaceFx(false, 0, 0);

        if (!this.finishConfirmed) {
          this.finishWaveTimer = (this.finishWaveTimer || 0) - dt;
          if (this.finishWaveTimer <= 0) {
            this.finishWaveTimer = 1.1;
            this.initFinishFireworks(p.finishRank || 1, true, true);
          }
        }
        if (this.finishFireworks && this.finishFireworks.length > 0) {
          this.updateFinishFireworks(dt);
        }

        // Aguarda ação do jogador (Enter, botão do controle, touch ou clique) após 0.65s
        if (!this.finishConfirmed && this.finishElapsed > 0.65) {
          const hasConfirmInput = !!(
            this.input.justPressedEnter ||
            this.input.justPressedNitro ||
            this.input.justPressedEsc ||
            this.input.justPressedLeaderboard ||
            this.input.lastCanvasClick
          );
          if (hasConfirmInput) {
            this.finishConfirmed = true;
            this.finishFadeTimer = 1.1;
            this.input.lastCanvasClick = null;
            this.input.clearPulses();
          }
        }

        if (this.finishConfirmed) {
          this.finishFadeTimer -= dt;
          this.finishFadeAlpha = Math.min(1.0, Math.max(0, 1.0 - (this.finishFadeTimer / 1.1)));
          if (this.finishFadeTimer <= 0) {
            this.finishingRace = false;
            this.finishConfirmed = false;
            this.preFinishShow = false;
            this.finishFireworks = [];
            this.finishConfetti = [];
            this.finishFadeAlpha = 0;
            this.finishRace();
            this.input.clearPulses();
            return;
          }
        } else {
          this.finishFadeAlpha = 0;
        }
      } else {
        if (!this.knockoutActive && this.gameMode !== 'TIME_TRIAL' && this.state === 'RACING' && p && p.laps >= (TOTAL_LAPS - 1)) {
          const distToFinish = p.nextLapTarget - p.totalDistance;
          if (distToFinish <= 115 * SEGMENT_LENGTH && distToFinish > 0) {
            if (!this.preFinishShow) {
              this.preFinishShow = true;
              this.preFinishIntensity = 0.35;
              this.preFinishWaveTimer = 0.90;
              this.initFinishFireworks(1, true);
            } else {
              this.preFinishIntensity = Math.min(1.0, (this.preFinishIntensity || 0.35) + dt * 1.0);
              this.preFinishWaveTimer = (this.preFinishWaveTimer || 0) - dt;
              if (this.preFinishWaveTimer <= 0) {
                this.preFinishWaveTimer = 0.90;
                this.initFinishFireworks(1, true, true);
              }
            }
          }
        }
        if (this.preFinishShow) {
          this.updateFinishFireworks(dt);
        }
        if (this.input.justPressedNitro && p.nitroCharges > 0 && p.nitroTimer <= 0 && this.state === 'RACING' && !p.inPitLane && !p.pitEntered) {
          p.nitroCharges--;
          p.nitroTimer = 3.0 + (p.nitroDurationBonus || 0);
          p.nitroDecayTimer = 0;
          this.audio.triggerNitroSound();
          this.vibrate([18, 20, 28]);
        }
        if (p.nitroTimer > 0) {
          p.nitroTimer -= dt;
          p.isNitro = true;
          if (p.nitroTimer <= 0) {
            p.nitroTimer = 0;
            p.isNitro = false;
            p.nitroDecayTimer = 3.0; // Inicia a desaceleração gradual suave de 3 segundos pós-nitro
          }
        } else {
          p.isNitro = false;
          if (p.nitroDecayTimer > 0) {
            p.nitroDecayTimer = Math.max(0, p.nitroDecayTimer - dt);
          }
        }

      // Detecção de Vácuo (Slipstream) progressivo e gradual:
      // Atinge o ápice de 100% a uma distância segura (<= 700 unidades, o dobro da anterior)
      // permitindo embalar e preparar o slingshot com perícia e sem colidir na traseira!
      p.inSlipstream = false;
      p.slipstreamIntensity = 0;
      p.slipstreamTarget = null;
      if (this.state === 'RACING' && p.speed > 35) {
        let bestIntensity = 0;
        let bestTarget = null;
        for (let i = 0; i < this.cars.length; i++) {
          const other = this.cars[i];
          if (other.isPlayer) continue;
          const aheadDz = this.shortestDeltaZ(other.z, p.z);
          if (aheadDz >= -30 && aheadDz <= 2600) {
            let distW = 0;
            if (aheadDz <= 700) {
              distW = 1.0;
            } else {
              const progress = (aheadDz - 700) / (2600 - 700);
              distW = Math.pow(1.0 - progress, 0.82);
            }
            const maxLat = 0.65 + 0.35 * (Math.max(0, aheadDz) / 2600);
            const latDiff = Math.abs(other.x - p.x);
            if (latDiff < maxLat) {
              const alignW = Math.max(0, 1.0 - (latDiff / maxLat));
              const intensity = Math.max(0, Math.min(1.0, distW * alignW));
              if (intensity > bestIntensity) {
                bestIntensity = intensity;
                bestTarget = other;
              }
            }
          }
        }
        if (bestIntensity > 0.015) {
          p.inSlipstream = true;
          p.slipstreamIntensity = bestIntensity;
          p.slipstreamTarget = bestTarget;
          p.slipstreamDecayTimer = 1.0; // Slingshot calibrado para 1 segundo com decaimento gradual
          p.slipstreamStoredIntensity = Math.max(p.slipstreamStoredIntensity || 0, bestIntensity);
          p.slipstreamPeakSpeed = Math.max(p.slipstreamPeakSpeed || 0, p.speed);
        }
      }

      if (!p.inSlipstream && p.slipstreamDecayTimer > 0) {
        p.slipstreamDecayTimer = Math.max(0, p.slipstreamDecayTimer - dt);
        if (p.slipstreamDecayTimer <= 0) {
          p.slipstreamStoredIntensity = 0;
          p.slipstreamPeakSpeed = 0;
        }
      }

      // Ganho progressivo de velocidade e aceleração conforme a proximidade (Fórmula 1):
      // Decaimento gradativo e proporcional ao longo de 1 segundo pós-desvio do vácuo
      const slingshotRatio = Math.max(0, Math.min(1.0, p.slipstreamDecayTimer / 1.0));
      const effectiveSlipInt = p.inSlipstream
        ? (p.slipstreamIntensity || 0)
        : (p.slipstreamDecayTimer > 0 ? ((p.slipstreamStoredIntensity || 0.4) * slingshotRatio) : 0);
      const slipInt = effectiveSlipInt;
      // Bônus de velocidade máxima do Nitro com rampa suave de decaimento de 3 segundos pós-término
      const nitroBoostRatio = p.isNitro
        ? 0.30
        : (p.nitroDecayTimer > 0 ? (0.30 * (p.nitroDecayTimer / 3.0)) : 0);
      const baseMax = this.getEffectiveMaxSpeed(p) * (1.0 + nitroBoostRatio);
      const speedGapBonus = (p.slipstreamTarget && p.slipstreamTarget.speed > p.speed)
        ? (p.slipstreamTarget.speed - p.speed) * 0.85 * effectiveSlipInt
        : 0;
      const vacuumSpeedBoost = ((baseMax * 0.22) + 24) * effectiveSlipInt;
      let effectiveMaxSpeed = baseMax + vacuumSpeedBoost + speedGapBonus;
      if (!p.inSlipstream && p.slipstreamDecayTimer > 0 && p.slipstreamPeakSpeed > effectiveMaxSpeed) {
        // Diminui gradativamente da velocidade de pico de volta à velocidade nominal ao longo de 1 segundo
        effectiveMaxSpeed = effectiveMaxSpeed + (p.slipstreamPeakSpeed - effectiveMaxSpeed) * slingshotRatio;
      }
      const accelNitroMul = p.isNitro ? 1.85 : (p.nitroDecayTimer > 0 ? (1.0 + 0.85 * (p.nitroDecayTimer / 3.0)) : 1.0);
      const effectiveAccel = model.acceleration * accelNitroMul * (1.0 + 1.25 * effectiveSlipInt);
      const speedRatio = Math.min(1.2, p.speed / Math.max(1, effectiveMaxSpeed));

      // Resposta analógica de pressão dos gatilhos L2 e R2 (ou 1.0 com teclado/touch)
      const throttleInput = p.isNitro ? 1.0 : (this.input.throttlePressure !== undefined ? this.input.throttlePressure : (this.input.up ? 1.0 : 0.0));
      const brakeInput = this.input.brakePressure !== undefined ? this.input.brakePressure : (this.input.down ? 1.0 : 0.0);

      const isAccelerating = ((throttleInput > 0.05) || p.isNitro) && (this.state === 'RACING');
      p.isBraking = (brakeInput > 0.05) && (this.state === 'RACING');

      // Curva de torque e resistência aerodinâmica para criar cadência real de aceleração através das marchas:
      const slope = (playerSeg.p2.world.y - playerSeg.p1.world.y) / SEGMENT_LENGTH;
      const airDragFactor = Math.pow(Math.min(1.0, speedRatio), 1.6) * 0.58;
      const torqueFactor = Math.max(0.32, 1.28 - airDragFactor);

      // Descida de ladeira (slope < 0): ganha aceleracao gravitacional e ultrapassa o limite de velocidade nominal!
      const downhillBonus = Math.max(0, -slope * 340);
      const dynamicMaxSpeed = effectiveMaxSpeed + downhillBonus;

      const isPowerBraking = isAccelerating && p.isBraking;

      if (isPowerBraking) {
        // Power Braking estilo Top Gear (Acelerador + Freio simultâneos):
        const powerBrakeRate = (6 + model.braking * 4.5) * brakeInput * dt;
        p.speed = Math.max(48, p.speed - powerBrakeRate);
      } else if (isAccelerating) {
        // Cadência de arrancada esportiva (mantendo estilingue, nitro e velocidade final)
        const basePower = p.isNitro ? (65 + effectiveAccel * 55) : (24 + effectiveAccel * 26);
        const rate = basePower * torqueFactor * throttleInput * dt;
        const suctionPull = (32 + model.acceleration * 38) * slipInt * dt;
        // Velocidade alvo correspondente à pressão no gatilho R2 (permite dosar velocidade de cruzeiro)
        const targetPartialSpeed = p.isNitro ? dynamicMaxSpeed : dynamicMaxSpeed * (0.35 + 0.65 * throttleInput);
        if (slope < -0.025 && p.speed > effectiveMaxSpeed) {
          p.downhillCarryTimer = 2.6;
        } else if (p.downhillCarryTimer > 0) {
          p.downhillCarryTimer = Math.max(0, p.downhillCarryTimer - dt);
        }
        if (p.speed < targetPartialSpeed) {
          p.speed = Math.min(p.speed + rate + suctionPull, targetPartialSpeed);
        } else if (slope >= 0 || throttleInput <= 0.85) {
          // Desaceleração cadenciada pós-slingshot, nitro e retorno ao plano (nunca freia enquanto slope < 0!)
          const excessSpeed = p.speed - targetPartialSpeed;
          const isSlingshot = (p.slipstreamDecayTimer > 0);
          const carryScale = (p.downhillCarryTimer > 0 && Math.abs(slope) <= 0.02) ? 0.45 : 1.0;
          const slopeDecayScale = (slope > 0.02) ? 0.45 : carryScale;
          const excessDecay = (isSlingshot
            ? Math.min(7.5, Math.max(3.2, excessSpeed * 0.15))
            : Math.min(4.8, Math.max(1.6, excessSpeed * 0.09))) * slopeDecayScale * dt;
          p.speed = Math.max(targetPartialSpeed, p.speed - excessDecay);
        }
      } else if (p.isBraking) {
        const brakeRate = (255 + model.braking * 175) * brakeInput * dt;
        p.speed = Math.max(p.speed - brakeRate, 0);
      } else {
        const downhillDragScale = (slope < 0) ? Math.max(0.08, 0.35 + slope * 2.5) : 1.0;
        const drag = (42 + speedRatio * 30) * downhillDragScale * dt;
        p.speed = Math.max(p.speed - drag, 0);
      }

      // Gravidade fisica continua:
      // - Descendo (slope < 0): ganho visível e contínuo de aceleração gravitacional proporcional à rampa!
      if (p.speed > 10 && slope < 0) {
        const gravityForce = Math.max(slope < -0.003 ? 6 * dt : 0, -slope * 540 * dt);
        // Permite embalar na descida somando perfeitamente a gravidade com a velocidade de vácuo, slingshot e nitro
        const downhillTerminalSpeed = dynamicMaxSpeed + 40;
        p.speed = Math.min(downhillTerminalSpeed, p.speed + gravityForce);
        // Trepidação de chassi proporcional ao excesso de velocidade na descida (reduzida pela metade)
        const pEffMax = this.getEffectiveMaxSpeed(p);
        if (p.speed > pEffMax) {
          const overDiff = (p.speed - pEffMax);
          this.shake = Math.max(this.shake, Math.min(1.4, overDiff * 0.04));
        }
      } else if (p.speed > 10 && slope > 0) {
        // Subindo (slope > 0): o peso da subida segura o carro de forma progressiva sem matar o embalo
        const gravityResistance = slope * 110 * dt;
        p.speed = Math.max(25, p.speed - gravityResistance);
      }

      const prevGear = p.currentGear;
      p.updateTransmission();
      if (this.state === 'RACING' && p.currentGear > prevGear && isAccelerating && p.speed > 55) {
        if (this.audio && typeof this.audio.playBeep === 'function') {
          this.audio.playBeep(95 + p.currentGear * 18, 0.035);
        }
      }
      if (isPowerBraking && p.speed > 35) {
        // Mantém o motor na faixa alta de giro e potência durante a tangência da curva
        p.rpm = Math.max(p.rpm, 5200);
      }

      // Esterçamento Analógico Suave (controla física + troca dos 3 sprites de curva/reta)
      let steerInput = 0;
      if (this.state === 'RACING') {
        if (this.input && Math.abs(this.input.analogSteer) > 0.04) {
          steerInput = this.input.analogSteer;
        } else {
          if (this.input.left) steerInput -= 1;
          if (this.input.right) steerInput += 1;
        }
      }
      p.steer = steerInput;

      if (steerInput !== 0) {
        const rampRate = (steerInput * p.steerAngle < 0) ? 13.5 : 8.8;
        p.steerAngle += (steerInput - p.steerAngle) * Math.min(1, rampRate * dt);
      } else {
        p.steerAngle += (0 - p.steerAngle) * Math.min(1, 10.8 * dt);
        if (Math.abs(p.steerAngle) < 0.01) p.steerAngle = 0;
      }

      // Acumulador progressivo e extra-suave de tempo segurando acelerador + freio na curva (sem solavancos ou puxões instantâneos)
      if (isPowerBraking && Math.abs(playerSeg.curve) > 0.1) {
        p.powerBrakeHoldTime = Math.min(3.0, (p.powerBrakeHoldTime || 0) + dt);
      } else {
        p.powerBrakeHoldTime = Math.max(0, (p.powerBrakeHoldTime || 0) - dt * 2.0);
      }
      const powerBrakeProgress = Math.min(1.0, (p.powerBrakeHoldTime || 0) / 2.4);

      if (Math.abs(p.steerAngle) > 0.01 && p.speed > 2) {
        const lowSpeedAuthority = Math.min(1, p.speed / 45);
        const highSpeedAuthority = 1.0 - Math.min(0.22, speedRatio * 0.18);
        // Resposta de esterçamento 100% natural e previsível, sem puxão abrupto no volante
        const steerPower = (2.15 * model.handling + 0.42) * lowSpeedAuthority * highSpeedAuthority;
        p.x += p.steerAngle * steerPower * dt;

        // Leve perda de velocidade por atrito lateral em curvas fortes (atenuada em descidas)
        if (Math.abs(playerSeg.curve) > 1.4 && speedRatio > 0.68 && !isPowerBraking) {
          const scrubScale = (slope < -0.01) ? 0.55 : 1.0;
          const scrub = Math.abs(p.steerAngle) * (1.15 - model.grip * 0.65) * 22 * scrubScale * dt;
          p.speed = Math.max(40, p.speed - scrub);
        }
      }

      // Força Centrífuga progressiva e equilibrada + amortecimento elástico de toque lateral
      if (playerSeg.curve !== 0 && p.speed > 15) {
        // Ao acionar acelerador + freio, segura o carro firme na tangente sem solavanco.
        // Quanto mais tempo mantiver o freio acionado, mais suavemente a centrífuga se estabiliza.
        const centrifugalSuppress = isPowerBraking ? (0.91 - 0.12 * powerBrakeProgress) : 1.0;
        const centrifugal = ((playerSeg.curve * (speedRatio * speedRatio) * 0.40) / model.centrifugalResistance) * centrifugalSuppress;
        p.x -= centrifugal * dt;

        // Puxada suave e progressiva para o traçado interno da curva (calibrada +25% mais suave para máxima fluidez e naturalidade)
        if (isPowerBraking && powerBrakeProgress > 0.05) {
          const curveDir = Math.sign(playerSeg.curve); // +1 curva à direita, -1 curva à esquerda
          const curveIntensity = Math.min(1.0, Math.abs(playerSeg.curve) / 2.5);
          const gentleInwardPull = curveDir * (0.082 * powerBrakeProgress * curveIntensity) * dt;
          p.x += gentleInwardPull;
        }
      }
      if (Math.abs(p.bumpVelX) > 0.003) {
        p.x += p.bumpVelX * dt;
        p.bumpVelX *= Math.exp(-6.5 * dt);
      } else {
        p.bumpVelX = 0;
      }
      p.x = Math.max(Math.min(p.x, 2.25), -2.25);

      // Colisão física com o guardrail das arquibancadas e paredes/portal do túnel
      if (playerSeg) {
        const aheadSeg = this.findSegment(p.z + SEGMENT_LENGTH);
        // 1. Batida na parede frontal do portal do túnel (antes de entrar, se estiver fora da boca)
        const entrySeg = (playerSeg.tunnelPortal === 'entry') ? playerSeg : ((aheadSeg && aheadSeg.tunnelPortal === 'entry') ? aheadSeg : null);
        if (entrySeg && Math.abs(p.x) > 1.24 && !p.inPitLane) {
          const dzPortal = this.shortestDeltaZ(p.z, entrySeg.p1.world.z);
          if (dzPortal <= 60 && dzPortal >= -95) {
            const pSign = (p.x >= 0) ? 1 : -1;
            p.z = this.wrapZ(entrySeg.p1.world.z - 96);
            p.x = pSign * 1.10;
            p.bumpVelX = -pSign * 0.65;
            p.speed = Math.max(25, p.speed * 0.35);
            this.shake = Math.max(this.shake, 3.6);
            if (p.collisionCooldown <= 0) {
              this.audio.playCrash();
              this.vibrate(70);
              p.collisionCooldown = 0.25;
            }
            for (let sp = 0; sp < 6; sp++) {
              this.particlePool.spawn(p.x, 0.06, p.z + 10, (Math.random() - 0.5) * 1.2, -0.35 - Math.random() * 0.35, 0.25, sp % 2 === 0 ? '#FFD700' : '#F97316');
            }
          }
        }
        // 2. Paredes laterais dentro do túnel
        if ((playerSeg.tunnel || (aheadSeg && aheadSeg.tunnel)) && Math.abs(p.x) > 1.18) {
          const tSign = (p.x >= 0) ? 1 : -1;
          p.x = tSign * 1.18;
          p.bumpVelX = -tSign * Math.max(Math.abs(p.bumpVelX || 0), 0.32);
          p.speed = Math.max(30, p.speed * 0.92);
          this.shake = Math.max(this.shake, 2.2);
          if (p.speed > 55) {
            for (let sp = 0; sp < 3; sp++) {
              this.particlePool.spawn(tSign * 1.25, 0.05, p.z - 4, -tSign * (0.25 + Math.random() * 0.35), -0.25 - Math.random() * 0.2, 0.18 + Math.random() * 0.08, sp % 2 === 0 ? '#FFD700' : '#F97316');
            }
          }
        }
        // 3. Faíscas e raspada leve nos guardrails
        if (!p.inPitLane && !playerSeg.tunnel) {
          const hitLeft = playerSeg.guardrailLeft && p.x < -1.16;
          const hitRight = playerSeg.guardrailRight && p.x > 1.16;
          if (hitLeft || hitRight) {
            const gSign = hitRight ? 1 : -1;
            p.x = gSign * 1.16;
            p.bumpVelX = -gSign * Math.max(Math.abs(p.bumpVelX || 0), 0.28);
            p.speed = Math.max(30, p.speed * 0.95);
            this.shake = Math.max(this.shake, 1.8);
            if (p.speed > 55) {
              for (let sp = 0; sp < 2; sp++) {
                this.particlePool.spawn(gSign * 1.22, 0.05, p.z - 4, -gSign * (0.25 + Math.random() * 0.35), -0.22 - Math.random() * 0.2, 0.18 + Math.random() * 0.08, sp === 0 ? '#FFD700' : '#F97316');
              }
            }
          }
        }
      }
      if (playerSeg && this.areGrandstandsEnabled()) {
        const aheadSeg = this.findSegment(p.z + SEGMENT_LENGTH);
        const gsList = [];
        if (playerSeg.pitWall) gsList.push(-(playerSeg.pitSide || 1));
        if (playerSeg.grandstandLeft) gsList.push(-1);
        if (playerSeg.grandstandRight) gsList.push(1);
        if (aheadSeg && aheadSeg.pitWall) gsList.push(-(aheadSeg.pitSide || 1));
        if (aheadSeg && aheadSeg.grandstandLeft) gsList.push(-1);
        if (aheadSeg && aheadSeg.grandstandRight) gsList.push(1);
        for (let gi = 0; gi < gsList.length; gi++) {
          const gs = gsList[gi];
          if (gs !== 0 && (p.x * gs) > 1.12) {
            p.x = gs * 1.12;
            const bounce = 0.32 + Math.min(0.55, (p.speed / 320) * 0.55);
            p.bumpVelX = -gs * Math.max(Math.abs(p.bumpVelX || 0), bounce);
            p.speed = Math.max(30, p.speed * 0.94);
            this.shake = Math.max(this.shake, 2.6);
            if (p.speed > 55) {
              for (let sp = 0; sp < 2; sp++) {
                this.particlePool.spawn(
                  gs * 1.19, 0.05, p.z - 4,
                  -gs * (0.25 + Math.random() * 0.35),
                  -0.25 - Math.random() * 0.35,
                  0.18 + Math.random() * 0.12,
                  sp === 0 ? '#FFD700' : '#FFFFFF'
                );
              }
            }
          }
        }
      }

      if (p.inPitLane) {
        p.speed = Math.min(p.speed, 140);
      }

      // Física diferenciada entre Zebra (Curb) e Grama (Off-road) — sem tremer a tela à toa!
      const absX = Math.abs(p.x);
      const isOffroad = absX > 1.08 && !p.inPitLane;

      if (isOffroad && p.speed > 45) {
        const offDepth = Math.min(1.5, (absX - 1.08) * 1.8 + 0.5);
        p.speed = Math.max(p.speed - (155 * offDepth) * dt, 42);
        this.shake = Math.max(this.shake * 0.85, 1.5);
        this.particlePool.spawn(p.x + (Math.random() - 0.5) * 0.18, 0, p.z, (Math.random() - 0.5) * 0.45, -0.26, 0.28, playerSeg.color.grass);
      } else {
        // Pista asfaltada lisa: zero vibração na câmera para eliminar qualquer sensação de náusea/enjoo
        this.shake = Math.max(0, this.shake - 25 * dt);
      }

      // Roll Dinâmico refinado: inclinação suave e natural da câmera proporcional à curva e velocidade
      const targetRoll = (-playerSeg.curve * 0.012) + (p.steerAngle * 0.016) * (p.speed / 200);
      this.cameraRoll += (targetRoll - this.cameraRoll) * 7.5 * dt;

      // Horizonte dinâmico por inclinação da pista em todas as pistas com ladeiras
      if (!this.finishingRace) {
        const segBack = this.findSegment(this.wrapZ(p.z - 2 * SEGMENT_LENGTH));
        const segAhead = this.findSegment(this.wrapZ(p.z + 6 * SEGMENT_LENGTH));
        const slope = (segAhead.p2.world.y - segBack.p1.world.y) / (9 * SEGMENT_LENGTH);
        const targetPitchOffset = Math.max(-40, Math.min(54, slope * 180));
        this.horizonPitchOffset += (targetPitchOffset - this.horizonPitchOffset) * Math.min(1, 5.0 * dt);
      } else {
        this.horizonPitchOffset = 0;
      }

      // Fumaça sutil de frenagem forte
      if (this.state === 'RACING' && p.isBraking && p.speed > 130 && !isPowerBraking && Math.random() < 0.45) {
        this.particlePool.spawn(
          p.x + (Math.random() - 0.5) * 0.24, -0.04, p.z - 6,
          (Math.random() - 0.5) * 0.35, -0.18 - Math.random() * 0.18,
          0.22, '#E2E8F0'
        );
      }

      // Faíscas/poeira ao raspar forte na zebra em alta velocidade, ou no guard-rail / muretas laterais
      if (absX >= 0.96 && absX <= 1.08 && p.speed > 165 && !p.inPitLane && Math.random() < 0.35) {
        const curbSide = (p.x > 0 ? 1 : -1);
        this.particlePool.spawn(
          p.x + curbSide * 0.10, -0.02, p.z - 5,
          -curbSide * (0.15 + Math.random() * 0.2), -0.20,
          0.16, Math.random() < 0.5 ? '#FACC15' : '#F8FAFC'
        );
      }
      if (absX >= 1.20 && p.speed > 55 && !p.inPitLane) {
        const sparkSide = (p.x > 0 ? 1 : -1);
        const sparkX = p.x + sparkSide * 0.12;
        const sparkCol = (Math.random() < 0.4) ? '#FFFFFF' : ((Math.random() < 0.5) ? '#FFD700' : '#FF6D00');
        this.particlePool.spawn(
          sparkX,
          0.02,
          p.z - 5,
          (Math.random() - 0.5) * 0.6 - sparkSide * 0.35,
          -Math.random() * 0.45 - 0.1,
          0.18 + Math.random() * 0.15,
          sparkCol
        );
      } else if (absX >= 0.98 && absX <= 1.18 && p.speed > 160 && Math.abs(p.steerAngle) > 0.35) {
        if (Math.random() < 0.45) {
          const sparkCol = (Math.random() < 0.5) ? '#FFD700' : '#FF9100';
          this.particlePool.spawn(
            p.x + (Math.random() - 0.5) * 0.20,
            0.04,
            p.z - 5,
            (Math.random() - 0.5) * 0.4,
            -Math.random() * 0.35 - 0.1,
            0.15 + Math.random() * 0.12,
            sparkCol
          );
        }
      }

      if (p.isNitro) {
        if (Math.random() < 0.65) {
          this.particlePool.spawn(p.x - 0.05, 0.01, p.z, (Math.random() - 0.5) * 0.08, -0.10, 0.12, '#00E5FF');
          this.particlePool.spawn(p.x + 0.05, 0.01, p.z, (Math.random() - 0.5) * 0.08, -0.10, 0.12, 'rgba(255, 255, 255, 0.75)');
        }
      } else if (p.inSlipstream && Math.random() < 0.45) {
        this.particlePool.spawn(p.x + (Math.random() - 0.5) * 0.28, -0.12, p.z + 40, 0, -0.05, 0.14, 'rgba(210, 245, 255, 0.45)');
      }

      // Detecção de derrapagem / Power Slide estilo Top Gear e frenagem forte
      const isPowerSliding = isPowerBraking && p.speed > 50 && (Math.abs(p.steerAngle) > 0.16 || Math.abs(playerSeg.curve) > 0.35);
      const isHardBraking = p.isBraking && p.speed > 95;
      const isSkidding = isPowerSliding || isHardBraking || (Math.abs(p.steerAngle) > 0.58 && speedRatio > 0.66 && Math.abs(playerSeg.curve) > 0.95) || (isOffroad && p.speed > 80);

      if (isSkidding && !isOffroad && this.state === 'RACING') {
        playerSeg.skidX = p.x;
        playerSeg.skidUntil = this.raceTimer + 7.0;
        if (Math.random() < 0.75) {
          // Fumaça de borracha nos pneus traseiros (mais intensa durante o power braking)
          const smokeAlpha = isPowerBraking ? '0.72' : '0.55';
          this.particlePool.spawn(p.x - 0.11, 0.04, p.z, (Math.random() - 0.5) * 0.22, -0.20, 0.24, `rgba(226, 232, 240, ${smokeAlpha})`);
          this.particlePool.spawn(p.x + 0.11, 0.04, p.z, (Math.random() - 0.5) * 0.22, -0.20, 0.24, `rgba(226, 232, 240, ${smokeAlpha})`);
        }
      }
      const onRumble = (this.state === 'RACING') && Math.abs(p.x) >= 0.88 && Math.abs(p.x) <= 1.22;
      const rainFactor = this.envCur ? (this.envCur.s.rain || 0) : 0;

      // Spray de água nos pneus traseiros em pista molhada (estilo F1)
      if (this.state === 'RACING' && rainFactor > 0.20 && p.speed > 75 && Math.random() < 0.72) {
        this.particlePool.spawn(p.x - 0.12, 0.02, p.z, (Math.random() - 0.5) * 0.35 - 0.12, -0.35 - Math.random() * 0.25, 0.22, 'rgba(200, 235, 255, 0.55)');
        this.particlePool.spawn(p.x + 0.12, 0.02, p.z, (Math.random() - 0.5) * 0.35 + 0.12, -0.35 - Math.random() * 0.25, 0.22, 'rgba(200, 235, 255, 0.55)');
      }

      // Faíscas de fundo plano em alta velocidade sobre zebras ou compressões de relevo
      const slopeDelta = Math.abs(playerSeg.p2.world.y - playerSeg.p1.world.y);
      if (this.state === 'RACING' && speedRatio > 0.88 && (onRumble || slopeDelta > 16) && Math.random() < 0.45) {
        this.particlePool.spawn(p.x + (Math.random() - 0.5) * 0.16, 0.04, p.z, (Math.random() - 0.5) * 0.65, -0.18 - Math.random() * 0.25, 0.16, '#FDE047');
      }

      const inTunnelAudio = !!(playerSeg && playerSeg.tunnel);
      this.audio.updateEngineRpm(p.rpm, isAccelerating || isPowerBraking, p.isNitro, p.model ? p.model.id : 'default', inTunnelAudio);
      this.audio.setSkid(isSkidding && !isHardBraking);
      this.audio.setSurfaceFx(onRumble, rainFactor, speedRatio);

      const stepZ = p.speed * 20 * dt;
      p.z = this.wrapZ(p.z + stepZ);
      p.totalDistance += stepZ;

      // Gravação do traçado para o Carro Fantasma (Time Trial)
      if (this.gameMode === 'TIME_TRIAL' && this.state === 'RACING') {
        this.ghostRecordTimer = (this.ghostRecordTimer || 0) + dt;
        if (this.ghostRecordTimer >= 0.033) {
          this.ghostRecordTimer = 0;
          this.currentGhostTrail = this.currentGhostTrail || [];
          this.currentGhostTrail.push({
            t: this.currentLapTime,
            x: p.x,
            z: p.z,
            steer: p.steerAngle,
            speed: p.speed
          });
        }
      }

      // Inicia a cronometragem da Volta 1 exatamente na passagem inicial da linha de largada
      if (!p.passedStartLine && p.totalDistance >= START_LINE_Z) {
        p.passedStartLine = true;
        this.currentLapTime = 0;
        if (this.radio) this.radio.speak("Largada autorizada! Volta 1 em andamento!", false);
      }

      if (this.state === 'RACING' && p.totalDistance >= p.nextLapTarget) {
        const lapTargetDist = p.nextLapTarget;
        p.nextLapTarget += this.track.totalLength;
        p.laps++;
        const thisLap = this.currentLapTime;
        this.lastLapTime = thisLap;
        if (this.bestLapTime === 0 || thisLap < this.bestLapTime) {
          this.bestLapTime = thisLap;
          const curTrack = TRACK_DEFINITIONS[this.trackIndex];
          let brokeRecord = false;
          if (curTrack && typeof TrackRecords !== 'undefined') {
            const recRes = TrackRecords.update(curTrack.id, this.bestLapTime, 0, this.player.driverName, this._getCleanCarName(this.player));
            brokeRecord = !!(recRes && recRes.brokeLapRecord);
          }
          if (this.radio) {
            this.radio.speak(brokeRecord ? "NOVO RECORDE DA PISTA!" : "Volta mais rápida da corrida!", brokeRecord);
          }
          if (this.gameMode === 'TIME_TRIAL' && this.currentGhostTrail && this.currentGhostTrail.length > 5) {
            this.bestGhostTrail = [...this.currentGhostTrail];
          }
        }
        this.currentGhostTrail = [];
        if (p.laps < TOTAL_LAPS) {
          this.currentLapTime = 0;
        }

        this.audio.playBeep(659, 0.25);
        this.lapBannerTimer = 2.0;

        if (this.isQualifying && p.laps >= 1) {
          this.finishQualySession(thisLap);
          this.input.clearPulses();
          return;
        }

        if (!this.knockoutActive && p.laps >= TOTAL_LAPS) {
          this.registerCarFinish(p, dt, stepZ, lapTargetDist);
          this.lapBannerTimer = 0;
          this.isLastLapBanner = false;
          this.lapBannerText = '';
          if (this.radio) this.radio.speak("Bandeira quadriculada! Corrida finalizada!", true);

          // Inicia transição de finalização: aguarda 3 segundos com câmera parada e fade até a classificação
          this.finishingRace = true;
          this.finishConfirmed = false;
          this.finishElapsed = 0;
          this.finishWaveTimer = 1.1;
          this.preFinishShow = false;
          this.preFinishIntensity = 1.0;
          this.finishFadeAlpha = 0;
          this.initFinishFireworks(p.finishRank || 1, false);

          // A CÂMERA PARA exatamente no momento em que o nosso carro bandeirou:
          this.finishCamOriginZ = this.wrapZ(p.z - PLAYER_Z_OFFSET);
          this.finishCameraX = p.x * this.getRoadWidth() * 0.65;
          const refSeg = this.findSegment(p.z);
          const refPercent = (p.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
          const playerWorldY = (1 - refPercent) * refSeg.p1.world.y + refPercent * refSeg.p2.world.y;
          this.finishCameraY = CAMERA_HEIGHT + playerWorldY;

          this.audio.playBeep(523, 0.2);
          setTimeout(() => this.audio.playBeep(659, 0.2), 200);
          setTimeout(() => this.audio.playBeep(880, 0.4), 400);

          this.input.clearPulses();
        } else {
          this.lapBannerText = `VOLTA ${p.laps + 1} / ${TOTAL_LAPS}`;
          if (p.laps + 1 === TOTAL_LAPS) {
            this.isLastLapBanner = true;
            this.lapBannerTimer = 3.2;
            this.audio.playBeep(880, 0.15);
            setTimeout(() => this.audio.playBeep(1100, 0.25), 160);
            if (this.radio) {
              const p1Car = this.cars && this.cars.reduce((best, c) => (!best || c.totalDistance > best.totalDistance) ? c : best, null);
              const closeLeader = p1Car && !p1Car.isPlayer && (p1Car.totalDistance - p.totalDistance) < 4500;
              this.radio.speak(closeLeader ? "Última volta! Líder logo à frente, ataque total!" : "Atenção: última volta! Dê tudo de si!", true);
            }
          } else {
            this.isLastLapBanner = false;
            if (this.radio) this.radio.speak(`Volta ${p.laps + 1}! Mantenha a pressão!`, false);
          }
        }
      }
    }

      // --- IA DOS 19 BOTS (LARGADA F1 + TRAÇADO + VÁCUO + 3 NITROS E ULTRAPASSAGEM) ---
      for (let i = 0; i < this.cars.length; i++) {
        const bot = this.cars[i];
        if (bot.isPlayer || bot.isRemote || (this.isOnlineRace && this.netplay && this.netplay.role === 'GUEST')) continue;

        if (bot.eliminated) {
          bot.isNitro = false;
          bot.isBraking = true;
          bot.speed = Math.max(0, bot.speed - 95 * dt);
          bot.x += (1.05 - bot.x) * Math.min(1, 2.2 * dt);
          continue;
        }

        if (this.raceTimer < bot.launchDelay) {
          bot.speed = 0;
          continue;
        }

        // Atualiza contadores de Nitro do Bot com decaimento suave de 3 segundos
        if (bot.nitroTimer > 0) {
          bot.nitroTimer -= dt;
          bot.isNitro = true;
          if (bot.nitroTimer <= 0) {
            bot.nitroTimer = 0;
            bot.isNitro = false;
            bot.nitroDecayTimer = 3.0; // Desaceleração gradual suave de 3s para os bots
          }
        } else {
          bot.isNitro = false;
          if (bot.nitroDecayTimer > 0) {
            bot.nitroDecayTimer = Math.max(0, bot.nitroDecayTimer - dt);
          }
        }
        if (bot.nitroCooldown > 0) {
          bot.nitroCooldown -= dt;
        }

        const botSeg = this.findSegment(bot.z);
        const botSlope = (botSeg.p2.world.y - botSeg.p1.world.y) / SEGMENT_LENGTH;
        // Velocidade alvo original dos bots (sem alteração de velocidade máxima)
        let baseTargetSpeed = this.getEffectiveMaxSpeed(bot) * bot.aiSkill * 0.96;
        if (Math.abs(botSeg.curve) > 2.0) baseTargetSpeed *= 0.86;
        // Gravidade para os rivais também (embalam na descida e pesam na subida)
        baseTargetSpeed += Math.max(-45, -botSlope * 210);

        // Vácuo para os Bots: detecta carros à frente (jogador ou outros bots)
        bot.inSlipstream = false;
        bot.slipstreamIntensity = 0;
        let leadCar = null;
        let leadDist = 9999;
        if (this.state === 'RACING' && bot.speed > 35) {
          let bestIntensity = 0;
          for (let k = 0; k < this.cars.length; k++) {
            if (i === k) continue;
            const other = this.cars[k];
            if (!!bot.inPitLane !== !!other.inPitLane) continue;
            const aheadDz = this.shortestDeltaZ(other.z, bot.z);
            if (aheadDz >= -30 && aheadDz <= 2600) {
              const distW = (aheadDz <= 700) ? 1.0 : Math.pow(1.0 - ((aheadDz - 700) / (2600 - 700)), 0.82);
              const maxLat = 0.65 + 0.35 * (Math.max(0, aheadDz) / 2600);
              const latDiff = Math.abs(other.x - bot.x);
              if (latDiff < maxLat) {
                const alignW = Math.max(0, 1.0 - (latDiff / maxLat));
                const intensity = Math.max(0, Math.min(1.0, distW * alignW));
                if (intensity > bestIntensity) {
                  bestIntensity = intensity;
                  leadCar = other;
                  leadDist = Math.max(0, aheadDz);
                }
              }
            }
          }
          if (bestIntensity > 0.015) {
            bot.inSlipstream = true;
            bot.slipstreamIntensity = bestIntensity;
            bot.slipstreamDecayTimer = 1.0; // Slingshot dos Bots calibrado para 1 segundo com decaimento gradual
            bot.slipstreamStoredIntensity = Math.max(bot.slipstreamStoredIntensity || 0, bestIntensity);
            bot.slipstreamPeakSpeed = Math.max(bot.slipstreamPeakSpeed || 0, bot.speed);
          }
        }

        if (!bot.inSlipstream && bot.slipstreamDecayTimer > 0) {
          bot.slipstreamDecayTimer = Math.max(0, bot.slipstreamDecayTimer - dt);
          if (bot.slipstreamDecayTimer <= 0) {
            bot.slipstreamStoredIntensity = 0;
            bot.slipstreamPeakSpeed = 0;
          }
        }

        // Aplica bônus progressivo de vácuo ao bot (velocidade máxima e aceleração)
        const botSlingshotRatio = Math.max(0, Math.min(1.0, bot.slipstreamDecayTimer / 1.0));
        const botSlipInt = bot.inSlipstream
          ? (bot.slipstreamIntensity || 0)
          : (bot.slipstreamDecayTimer > 0 ? ((bot.slipstreamStoredIntensity || 0.4) * botSlingshotRatio) : 0);
        const botNitroBoostMul = bot.isNitro
          ? 0.30
          : (bot.nitroDecayTimer > 0 ? (0.30 * (bot.nitroDecayTimer / 3.0)) : 0);
        const botDownhillBonus = Math.max(0, -botSlope * 240);
        const botBaseMax = (bot.isNitro || bot.nitroDecayTimer > 0)
          ? (this.getEffectiveMaxSpeed(bot) * (1.0 + botNitroBoostMul)) + botDownhillBonus
          : baseTargetSpeed;
        const botCatchBonus = (leadCar && leadCar.speed > bot.speed)
          ? (leadCar.speed - bot.speed) * 0.85 * botSlipInt
          : 0;
        const botVacuumTopBoost = ((botBaseMax * 0.22) + 24) * botSlipInt;
        let targetSpeed = botBaseMax + botVacuumTopBoost + botCatchBonus;
        if (!bot.inSlipstream && bot.slipstreamDecayTimer > 0 && bot.slipstreamPeakSpeed > targetSpeed) {
          // Diminui gradativamente de volta ao longo de 1 segundo
          targetSpeed = targetSpeed + (bot.slipstreamPeakSpeed - targetSpeed) * botSlingshotRatio;
        }

        // Bônus do Nitro ativo do Bot (soma com descida de ladeira)
        if (bot.isNitro) {
          targetSpeed = (this.getEffectiveMaxSpeed(bot) * 1.30) + botDownhillBonus;
        }

        // Inteligência de Uso dos 3 Nitros pelos Bots (mais estratégica e agressiva)
        if (this.state === 'RACING' && this.raceTimer > 1.8 && bot.nitroCharges > 0 && bot.nitroTimer <= 0 && bot.nitroCooldown <= 0 && !bot.inPitLane && !bot.pitEntered) {
          const isStraight = Math.abs(botSeg.curve) < 1.1;
          // Caso 1: Vácuo próximo querendo ultrapassar na reta (slingshot + nitro)
          const shouldDraftPass = leadCar && leadDist < 340 && isStraight && (bot.speed > 115);
          // Caso 2: Saída de curva para reta acelerando forte
          const shouldExitLaunch = isStraight && bot.speed < this.getEffectiveMaxSpeed(bot) * 0.88 && Math.random() < 0.12;
          // Caso 3: Disputa acirrada com o jogador (defendendo posição ou atacando para ultrapassar)
          const playerDz = this.shortestDeltaZ(this.player.z, bot.z);
          const shouldFightPlayer = !this.player.inPitLane && Math.abs(playerDz) < 320 && (isStraight || playerDz < 0) && Math.random() < 0.15;

          if (shouldDraftPass || shouldExitLaunch || shouldFightPlayer) {
            bot.nitroCharges--;
            bot.nitroTimer = 3.0;
            bot.nitroCooldown = 4.2 + Math.random() * 4.5;
            bot.isNitro = true;
          }
        }

        // Traçado, Tangência, Defesa Ativa e Estratégia de Vácuo/Estilingue dos Bots (em todo o jogo)
        const startHoldTime = 3.6;
        if (this.raceTimer < startHoldTime) {
          // Nos primeiros segundos após a largada, os bots mantêm a coluna do grid sem cruzamentos bruscos
          bot.targetX = (bot.gridStartX !== undefined) ? bot.gridStartX : bot.x;
        } else {
          const pers = bot.aiPersonality || 'TECHNICAL';
          const playerOnSameLane = (!!bot.inPitLane === !!this.player.inPitLane);
          const pDistZ = this.shortestDeltaZ(this.player.z, bot.z);
          const isPlayerAttacking = (playerOnSameLane && pDistZ < 0 && pDistZ > -260 && this.player.speed > bot.speed - 12);

          const maxApex = 0.68;
          const maxStdApex = 0.64;
          const maxLaneLim = 0.78;

          if (isPlayerAttacking && Math.abs(botSeg.curve) < 1.5) {
            // Defesa ativa: fecha a linha de ultrapassagem do jogador com firmeza proporcional à personalidade
            const defRate = (pers === 'AGGRESSIVE') ? 3.5 : ((pers === 'TECHNICAL') ? 2.6 : 1.9);
            bot.targetX += (this.player.x - bot.targetX) * defRate * dt;
            bot.targetX = Math.max(-maxLaneLim, Math.min(maxLaneLim, bot.targetX));
          } else if (pers === 'TECHNICAL' && botSeg.curve !== 0) {
            // Técnico: tangência perfeita no apex e linha cirúrgica na curva
            const apexX = Math.max(-maxApex, Math.min(maxApex, -botSeg.curve * 0.34));
            bot.targetX += (apexX - bot.targetX) * 2.8 * dt;
          } else if (pers === 'PRESSURE_PRONE' && playerOnSameLane && Math.abs(pDistZ) < 160 && pDistZ < 0 && Math.abs(this.player.x - bot.x) < 0.42) {
            // Propenso a pressão: oscila levemente sob pressão extrema, mas mantém ritmo forte
            bot.pressureTimer = Math.min(2.5, (bot.pressureTimer || 0) + dt * 1.3);
            if (bot.pressureTimer > 0.9) {
              bot.targetX += Math.sin(this.raceTimer * 10) * 0.14 * dt;
              targetSpeed *= 0.97;
            }
          } else {
            if (botSeg.curve !== 0) {
              const apexX = Math.max(-maxStdApex, Math.min(maxStdApex, -botSeg.curve * 0.26));
              bot.targetX += (apexX - bot.targetX) * 2.1 * dt;
            } else if (bot.inSlipstream && leadCar && leadDist > 420) {
              // Em vácuo: alinha atrás do carro da frente para embalar, e já sai para ultrapassar abaixo de 420
              bot.targetX += (leadCar.x - bot.targetX) * 3.4 * dt;
            } else {
              bot.laneChangeTimer -= dt;
              if (bot.laneChangeTimer <= 0) {
                bot.laneChangeTimer = 2.4 + Math.random() * 3.0;
                bot.targetX = (Math.random() - 0.5) * 0.95;
              }
            }
          }
        }

        let blocked = false;
        let urgentDodge = false;
        if (bot.bumpBoostTimer > 0) {
          bot.bumpBoostTimer -= dt;
        }

        // Manobra inteligente: evitar batidas de lado e traseira + ultrapassagem via estilingue
        for (let j = 0; j < this.cars.length; j++) {
          if (i === j) continue;
          const other = this.cars[j];
          if (!!bot.inPitLane !== !!other.inPitLane) continue;
          const distZ = this.shortestDeltaZ(other.z, bot.z);
          const latDiff = Math.abs(other.x - bot.x);

          // 0. BANDEIRA AZUL: se bot for retardatário (1+ volta atrás) e líder estiver atrás, abre passagem
          if (this.track && this.track.totalLength > 0 && distZ < 0 && distZ > -1800 &&
              other.totalDistance > bot.totalDistance + this.track.totalLength * 0.75 && !bot.inPitLane) {
            bot.targetX = (other.x >= 0) ? -0.78 : 0.78;
            targetSpeed = Math.min(targetSpeed, other.speed * 0.90);
          }

          // 1. CARROS EMPARELHADOS LATERALMENTE (|distZ| <= 55):
          // Afasta suavemente durante a corrida para evitar contato lateral sem criar embolo
          if (this.raceTimer > (startHoldTime + 0.4) && Math.abs(distZ) <= 55 && latDiff < 0.44) {
            const avoidDir = (bot.x >= other.x) ? 1 : -1;
            bot.targetX += avoidDir * (0.44 - latDiff) * 1.35 * dt;
            bot.targetX = Math.max(-0.85, Math.min(0.85, bot.targetX));
          }

          // 2. CARRO À FRENTE NO MESMO TRILHO (distZ > 0):
          if (distZ > 0 && distZ < 520 && latDiff < 0.38) {
            blocked = true;
            const passDist = (bot.aiPersonality === 'AGGRESSIVE') ? 500 : 460;
            const canCommitPass = (distZ < passDist && (bot.speed >= other.speed - 8 || (bot.slipstreamIntensity || 0) > 0.10));
            if (this.raceTimer > 2.8 && canCommitPass) {
              // 3 faixas globais: usa os limites da pista (-0.74, 0, +0.74) para ultrapassagens arrojadas sem bater na traseira
              const lanes3 = [-0.74, 0, 0.74];
              let bestLane = bot.targetX;
              let bestCost = Infinity;
              for (let li = 0; li < lanes3.length; li++) {
                const lx = lanes3[li];
                let cost = Math.abs(lx - bot.x) * 32;
                for (let m = 0; m < this.cars.length; m++) {
                  if (m === i) continue;
                  const mc = this.cars[m];
                  if (mc.eliminated || (!!bot.inPitLane !== !!mc.inPitLane)) continue;
                  const mdz = this.shortestDeltaZ(mc.z, bot.z);
                  if (mdz > -75 && mdz < 460 && Math.abs(mc.x - lx) < 0.34) {
                    cost += 600 - Math.max(0, mdz);
                  }
                }
                if (cost < bestCost) {
                  bestCost = cost;
                  bestLane = lx;
                }
              }
              bot.targetX = bestLane;
              if (distZ < 260 && latDiff < 0.38 && bot.speed > other.speed - 4) {
                urgentDodge = true;
              }
              bot.slipstreamDecayTimer = 1.2;
            }
            // Controle preventivo de aproximação (evita bater na traseira caso todas as faixas estejam ocupadas)
            if (distZ < 120 && latDiff < 0.34 && bot.speed > other.speed + 2) {
              targetSpeed = Math.min(targetSpeed, other.speed * 0.95);
              if (distZ < 85 && latDiff < 0.30) {
                bot.speed = Math.max(other.speed * 0.93, bot.speed - 220 * dt);
              }
            }
          }
        }

        // Bot usando o Pit Lane por estratégia (decide pouco antes da entrada entre a volta 2 e a última volta, nunca após bandeirar)
        const botPs = (botSeg && botSeg.pitSide) ? botSeg.pitSide : 1;
        const botCanPit = (!bot.finished && bot.laps >= 1 && bot.laps < TOTAL_LAPS && bot.pitUsedLap !== bot.laps);
        const approachingPitEntry = (botSeg && botSeg.index >= Math.max(0, START_LINE_SEG - 16) && botSeg.index < START_LINE_SEG + 12);
        if (botCanPit && botSeg && (botSeg.pitWall || approachingPitEntry)) {
          if (!bot.pitEntered && (botSeg.pitEntry || approachingPitEntry) && bot.pitStrategyLap !== bot.laps) {
            bot.pitStrategyLap = bot.laps;
            let pitChance = 0;
            if (bot.nitroCharges === 0) pitChance = 0.75;
            else if (bot.nitroCharges === 1) pitChance = 0.45;
            else if (bot.nitroCharges === 2) pitChance = 0.15;
            bot.pitWant = Math.random() < pitChance;
          }
          if (bot.pitWant && !bot.pitEntered) {
            if (botSeg.pitEntry) {
              bot.targetX = botPs * (1.55 + (((bot.id || 0) % 3) - 1) * 0.18);
            } else if (approachingPitEntry) {
              // Alinha na margem da entrada antes da mureta começar
              bot.targetX = botPs * 0.92;
            } else {
              // Passou da janela de entrada sem conseguir cruzar
              bot.pitWant = false;
            }
          }
          if (bot.pitEntered || (bot.pitWant && botSeg.pitEntry)) {
            if (botSeg.pitExit && bot.pitEntered) {
              bot.targetX = botPs * 0.55;
              bot.pitWant = false;
            } else {
              bot.targetX = botPs * (1.58 + (((bot.id || 0) % 3) - 1) * 0.20);
            }
            if ((bot.x * botPs) >= 1.04) {
              const wasInPit = !!bot.inPitLane;
              bot.inPitLane = true;
              bot.pitEntered = true;
              if (!wasInPit && this.radio && bot.totalDistance > p.totalDistance && (bot.totalDistance - p.totalDistance) < 5000) {
                if (!this.lastPitRadioTime || (this.raceTimer - this.lastPitRadioTime) > 8.0) {
                  this.lastPitRadioTime = this.raceTimer;
                  this.radio.speak(`${bot.driverName || 'Rival'} entrou nos boxes!`, false);
                }
              }
              bot.isNitro = false;
              bot.nitroTimer = 0;
              bot.nitroDecayTimer = 0;
              bot.pitTimer = (bot.pitTimer || 0) + dt;
              targetSpeed = Math.min(targetSpeed, 140);
              bot.speed = Math.min(bot.speed, 140);
            } else if (bot.pitEntered && botSeg.pitExit) {
              if ((bot.pitTimer || 0) >= 0.65) {
                bot.nitroCharges = 3;
                bot.pitUsedLap = bot.laps;
                const botExitBoost = Math.round(this.getEffectiveMaxSpeed(bot) * 0.92);
                bot.speed = Math.max(bot.speed, botExitBoost);
              }
              bot.inPitLane = false;
              bot.pitEntered = false;
              bot.pitWant = false;
              bot.pitTimer = 0;
            }
            if (bot.pitEntered && !botSeg.pitExit && (bot.x * botPs) < 1.13) {
              bot.x = botPs * 1.13;
            }
          }
        } else if (bot.pitEntered) {
          if ((bot.pitTimer || 0) >= 0.65) {
            bot.nitroCharges = 3;
            bot.pitUsedLap = bot.laps;
            const botExitBoost = Math.round(this.getEffectiveMaxSpeed(bot) * 0.92);
            bot.speed = Math.max(bot.speed, botExitBoost);
          }
          bot.inPitLane = false;
          bot.pitEntered = false;
          bot.pitWant = false;
          bot.pitTimer = 0;
        } else {
          bot.inPitLane = false;
          bot.pitWant = false;
        }

        // Colisão física dos bots com o guardrail das arquibancadas e mureta do Pit Lane em todas as pistas
        if (botSeg) {
          const showBotGs = this.areGrandstandsEnabled();
          if (botSeg.pitWall) {
            const gsPit = -(botSeg.pitSide || 1);
            if (showBotGs && (bot.x * gsPit) > 1.12) {
              bot.x = gsPit * 1.12;
              bot.speed *= 0.96;
            }
            const botWallDist = botSeg.pitExit ? (2.26 - 1.10 * (botSeg.pitExitT1 || 0)) : 2.26;
            const botWallLimit = Math.max(1.06, botWallDist - 0.10);
            if ((bot.x * botPs) > botWallLimit) {
              bot.x = botPs * botWallLimit;
              bot.speed *= 0.96;
            }
          }
          if (showBotGs && botSeg.grandstandLeft && bot.x < -1.12) {
            bot.x = -1.12;
            bot.speed *= 0.96;
          }
          if (showBotGs && botSeg.grandstandRight && bot.x > 1.12) {
            bot.x = 1.12;
            bot.speed *= 0.96;
          }
          if (botSeg.tunnel && Math.abs(bot.x) > 1.14) {
            bot.x = (bot.x >= 0 ? 1 : -1) * 1.14;
            bot.speed *= 0.94;
          }
        }

        // Aplicação de aceleração e frenagem do Bot
        if (blocked && bot.speed > targetSpeed + 8 && bot.bumpBoostTimer <= 0) {
          bot.speed = Math.max(bot.speed - 210 * dt, targetSpeed);
          bot.isBraking = true;
        } else {
          bot.isBraking = false;
          if (bot.speed < targetSpeed) {
            const botSpeedRatio = Math.max(0, bot.speed / this.getEffectiveMaxSpeed(bot));
            const botAirDrag = Math.pow(Math.min(1.0, botSpeedRatio), 1.6) * 0.58;
            const botTorque = Math.max(0.32, 1.28 - botAirDrag);
            const nitroAccel = bot.isNitro ? 1.75 : (bot.nitroDecayTimer > 0 ? (1.0 + 0.75 * (bot.nitroDecayTimer / 3.0)) : 1.0);
            const accelMul = nitroAccel + (1.10 * (bot.slipstreamIntensity || 0));
            const baseBotPower = bot.isNitro ? (65 + bot.model.acceleration * 55) : (24 + bot.model.acceleration * 26);
            const launchRate = baseBotPower * botTorque * accelMul * dt;
            const botSuctionPull = (32 + bot.model.acceleration * 38) * (bot.slipstreamIntensity || 0) * dt;
            bot.speed = Math.min(bot.speed + launchRate + botSuctionPull, targetSpeed);
          } else if (bot.bumpBoostTimer <= 0 && !bot.isNitro) {
            const botExcess = bot.speed - targetSpeed;
            if (botExcess > 0) {
              const isSlingshot = (bot.slipstreamDecayTimer > 0);
              // Desaceleração cadenciada e gradual pós-slingshot para os bots também
              const excessDecay = isSlingshot
                ? Math.min(7.5, Math.max(3.2, botExcess * 0.15)) * dt
                : Math.min(9.0, Math.max(3.8, botExcess * 0.18)) * dt;
              bot.speed = Math.max(targetSpeed, bot.speed - excessDecay);
            }
          }
        }

        if (bot.bumpVelX) {
          if (Math.abs(bot.bumpVelX) > 0.003) {
            bot.x += bot.bumpVelX * dt;
            bot.bumpVelX *= Math.exp(-6.0 * dt);
          } else {
            bot.bumpVelX = 0;
          }
        }
        const botInPitFlow = !!(bot.inPitLane || bot.pitEntered || (bot.pitWant && botSeg && (botSeg.pitEntry || (botSeg.index >= Math.max(0, START_LINE_SEG - 16) && botSeg.index < START_LINE_SEG + 12))));
        if (Math.abs(bot.x) > 1.0 && !botInPitFlow) {
          // Na grama, desacelera suavemente por atrito e busca retornar a pista
          bot.targetX = (bot.x > 0 ? 0.70 : -0.70);
          bot.speed = Math.max(40, bot.speed - 90 * dt);
        } else if (!botInPitFlow) {
          bot.targetX = Math.max(-0.78, Math.min(0.78, bot.targetX));
        }
        const prevBotX = bot.x;
        const isAggroBot = (bot.aiPersonality === 'AGGRESSIVE');
        const botLatRate = botInPitFlow ? 2.8 : (urgentDodge ? 4.4 : (blocked ? (isAggroBot ? 2.25 : 1.85) : (isAggroBot ? 1.55 : 1.35)));
        let latStep = (bot.targetX - bot.x) * botLatRate * dt;
        const maxLatStep = (botInPitFlow ? 2.4 : (urgentDodge ? 2.3 : (isAggroBot ? 1.10 : 0.90))) * dt;
        if (latStep > maxLatStep) latStep = maxLatStep;
        else if (latStep < -maxLatStep) latStep = -maxLatStep;
        bot.x += latStep;

        // Angulo visual dos bots para acionar os 3 sprites (curva a esquerda, reto, curva a direita)
        const lateralVel = latStep / Math.max(0.001, dt);
        const desiredBotSteer = Math.max(-1, Math.min(1, lateralVel * 1.15 + botSeg.curve * 0.16));
        bot.steerAngle += (desiredBotSteer - bot.steerAngle) * Math.min(1, 5.0 * dt);

        const botStepZ = bot.speed * 20 * dt;
        bot.z = this.wrapZ(bot.z + botStepZ);
        bot.totalDistance += botStepZ;

        if (bot.totalDistance >= bot.nextLapTarget) {
          const lapTargetDist = bot.nextLapTarget;
          bot.nextLapTarget += this.track.totalLength;
          bot.laps++;
          if (!this.knockoutActive && bot.laps >= TOTAL_LAPS) {
            this.registerCarFinish(bot, dt, botStepZ, lapTargetDist);
          }
        }

        if (bot.collisionCooldown > 0) bot.collisionCooldown -= dt;
      }

      if (this.isOnlineRace) {
        this.syncOnlineRace(dt);
      }

      // --- FISICA DE COLISAO REALISTA (ESTILO TOP GEAR + RESPEITO A LARGURA REAL DO CARRO) ---
      if (p.collisionCooldown > 0) p.collisionCooldown -= dt;

      for (let i = 0; i < this.cars.length; i++) {
        const bot = this.cars[i];
        if (bot.isPlayer || bot.eliminated || (!!p.inPitLane !== !!bot.inPitLane)) continue;
        if (this.finishingRace) continue; // Após bandeirar, o carro do jogador desacelera em segurança sem colisão

        // dz < 0: bot está à frente do jogador | dz > 0: bot está atrás do jogador
        const dz = this.shortestDeltaZ(p.z, bot.z);
        const dx = p.x - bot.x;
        const absDx = Math.abs(dx);

        // Som de vento cortando (Whoosh) bidirecional ao ultrapassar ou ser ultrapassado em alta velocidade
        const prevDz = bot.lastOvertakeDz !== undefined ? bot.lastOvertakeDz : dz;
        bot.lastOvertakeDz = dz;
        const playerPassedBot = (prevDz < 0 && dz >= 0 && dz <= 45 && p.speed > 130 && (p.speed - bot.speed) > 15);
        const botPassedPlayer = (prevDz >= 0 && dz < 0 && dz >= -45 && bot.speed > 130 && (bot.speed - p.speed) > 15);
        if ((playerPassedBot || botPassedPlayer) && absDx < 0.85) {
          if (!this.lastWhooshTime || (this.raceTimer - this.lastWhooshTime) > 0.45) {
            this.lastWhooshTime = this.raceTimer;
            const fastSpeed = playerPassedBot ? p.speed : bot.speed;
            if (this.audio && typeof this.audio.playWhoosh === 'function') {
              this.audio.playWhoosh(Math.min(1.2, fastSpeed / (playerPassedBot ? 200 : 225)));
            }
            if (botPassedPlayer) {
              this.shake = Math.max(this.shake, 0.55);
            }
          }
        }

        // Largura física de contato lateral calibrada (proporcional à largura da pista, permitindo 3 carros lado a lado na pista TESTE)
        const roadWScale = ROAD_WIDTH / this.getRoadWidth();
        const COLLISION_WIDTH = 0.325 * roadWScale;
        const rearWidth = 0.28 * roadWScale;
        const tunneledRear = (prevDz < 0 && dz >= -66 && dz < 95 && absDx < rearWidth && p.speed > bot.speed);

        // Ignora carros fora do alcance visual e físico (cobrindo comprimento total + esquinas + anti-tunelamento)
        if (!tunneledRear && (dz <= -105 || dz >= 95 || absDx >= COLLISION_WIDTH)) continue;

        let didCollide = false;

        if ((dz <= -52 || tunneledRear) && absDx < rearWidth && p.speed >= bot.speed - 5) {
          // ========================================================
          // 1. COLISÃO TRASEIRA (ESTILO TOP GEAR):
          // Jogador bateu na traseira do rival à frente!
          // O jogador perde velocidade (bate no "muro") e o rival ganha impulso para frente!
          // ========================================================
          didCollide = true;
          const speedDiff = Math.max(0, p.speed - bot.speed);

          // Jogador perde velocidade significativa e é contido atrás do rival
          p.speed = Math.max(30, Math.min(p.speed - 36 - speedDiff * 0.45, bot.speed * 0.88));
          p.z = this.wrapZ(bot.z - 68);

          // Rival recebe um impulso direto para frente (estilo Top Gear)
          const forwardImpulse = 26 + Math.min(38, speedDiff * 0.50);
          bot.speed = Math.min(bot.speed + forwardImpulse, this.getEffectiveMaxSpeed(bot) * 1.25);
          bot.bumpBoostTimer = 1.8; // Mantém o impulso sem a IA frear de imediato
          bot.z = this.wrapZ(bot.z + 20);
          bot.totalDistance += 20;

          // Se bateu descentralizado, desvia levemente para o lado
          if (absDx > 0.08) {
            p.bumpVelX = (dx >= 0 ? 0.42 : -0.42);
          }
          this.shake = 2.4;
        } else if (dz >= 66 && absDx < 0.27 && bot.speed > p.speed) {
          // ========================================================
          // 2. RIVAL BATEU NA TRASEIRA DO JOGADOR
          // ========================================================
          didCollide = true;
          bot.speed = Math.max(30, p.speed * 0.84);
          const pMaxVal = this.getEffectiveMaxSpeed(p);
          const playerTopSpeed = (p.isNitro ? (pMaxVal * 1.30) : pMaxVal);
          p.speed = Math.min(p.speed + 20, playerTopSpeed * 1.10);
          bot.z = this.wrapZ(p.z - 68);
          this.shake = 1.8;
        } else {
          // ========================================================
          // 3. CONTATO LATERAL / ESQUINA (PORTA-A-PORTA E FECHADA NA ULTRAPASSAGEM):
          // Emula o comprimento lateral do carro: mesmo meio carro à frente ou atrás,
          // há raspagem lateral leve/firme proporcional ao overlap, sem atravessar.
          // ========================================================
          didCollide = true;
          const isGlancingCorner = (Math.abs(dz) >= 46);
          const overlap = Math.max(0.012, COLLISION_WIDTH - absDx);
          const dirX = (dx >= 0) ? 1 : -1;
          const sepFactor = isGlancingCorner ? 0.30 : 0.45;

          // Separação física imediata (garante que nunca passem um por dentro do outro)
          p.x += dirX * overlap * sepFactor;
          bot.x -= dirX * overlap * sepFactor;

          // Sem problema sair da pista (pode ir até a grama e voltar naturalmente)
          p.x = Math.max(-1.95, Math.min(1.95, p.x));
          bot.x = Math.max(-1.95, Math.min(1.95, bot.x));

          // Impulso lateral suave estilo F1 para evitar tombamentos bruscos no toque
          const colScale = 0.22;
          const impulseBase = (isGlancingCorner ? 0.38 : 0.58) * colScale;
          const impulseSlope = (isGlancingCorner ? 0.45 : 0.70) * colScale;
          p.bumpVelX = dirX * (impulseBase + overlap * impulseSlope);
          bot.bumpVelX = -dirX * (impulseBase + overlap * impulseSlope);
          bot.targetX = Math.max(-0.85, Math.min(0.85, bot.x - dirX * 0.14));

          const speedLoss = isGlancingCorner ? 1.8 : 3.2;
          p.speed = Math.max(30, p.speed - speedLoss);
          bot.speed = Math.max(30, bot.speed - speedLoss);
          this.shake = isGlancingCorner ? 0.9 : 1.4;
        }

        if (didCollide) {
          if (p.collisionCooldown <= 0) {
            this.audio.playCrash();
            this.vibrate(35);
            p.collisionCooldown = 0.12;
            bot.collisionCooldown = 0.12;
          }

          // Faíscas vibrantes e bem visíveis saindo do ponto exato de contato da lataria
          const contactX = (p.x + bot.x) / 2;
          for (let k = 0; k < 8; k++) {
            this.particlePool.spawn(
              contactX, -0.06, p.z,
              (Math.random() - 0.5) * 1.6 + (dx >= 0 ? 0.3 : -0.3),
              -Math.random() * 0.75,
              0.26, (k % 2 === 0) ? '#FFD700' : ((k % 3 === 0) ? '#FFFFFF' : '#FF9100')
            );
          }
        }
      }

      // Colisão mútua entre bots da CPU para evitar que passem um por dentro do outro
      const botColWidth = 0.325 * (ROAD_WIDTH / this.getRoadWidth());
      for (let i = 0; i < this.cars.length; i++) {
        const carA = this.cars[i];
        if (carA.isPlayer) continue;
        for (let j = i + 1; j < this.cars.length; j++) {
          const carB = this.cars[j];
          if (carB.isPlayer) continue;

          const dz = Math.abs(this.shortestDeltaZ(carA.z, carB.z));
          const dx = carA.x - carB.x;
          const absDx = Math.abs(dx);

          if (dz <= 46 && absDx < botColWidth) {
            const overlap = (botColWidth - absDx);
            const dirX = (dx >= 0) ? 1 : -1;
            const botBounce = (this.raceTimer < 6.0 ? 0.08 : 0.14);
            carA.x = Math.max(-1.95, Math.min(1.95, carA.x + dirX * overlap * 0.42));
            carB.x = Math.max(-1.95, Math.min(1.95, carB.x - dirX * overlap * 0.42));
            carA.bumpVelX = dirX * botBounce;
            carB.bumpVelX = -dirX * botBounce;
            const scrubFactor = Math.max(0.90, 1 - 0.18 * dt);
            carA.speed = Math.max(30, carA.speed * scrubFactor);
            carB.speed = Math.max(30, carB.speed * scrubFactor);
          }
        }
      }

      // --- FÍSICA DE COLISÃO COM CENÁRIO LATERAL (POSTES, ÁRVORES, PLACAS E OUTDOORS) ---
      if (p.sceneryCollisionCooldown > 0) {
        p.sceneryCollisionCooldown -= dt;
      }

      if (this.track && this.track.segments && !this.finishingRace && (this.state === 'RACING' || this.state === 'COUNTDOWN')) {
        const totalSegs = this.track.segments.length;
        const pSegIdx = Math.floor(p.z / SEGMENT_LENGTH) % totalSegs;
        const checkOffsets = [-1, 0, 1];

        for (let o = 0; o < checkOffsets.length; o++) {
          const sIdx = (pSegIdx + checkOffsets[o] + totalSegs) % totalSegs;
          const seg = this.track.segments[sIdx];
          if (!seg || !seg.scenery) continue;

          const scList = Array.isArray(seg.scenery) ? seg.scenery : [seg.scenery];
          let hitScenery = false;

          for (let sc of scList) {
            if (!sc || typeof sc.offset !== 'number') continue;

            const dz = Math.abs(this.shortestDeltaZ(p.z, seg.p1.world.z));
            if (dz > 52) continue;

            let colRadius = 0.28;
            if (sc.type === 'billboard' || sc.type === 'building') {
              colRadius = 0.46;
            } else if (sc.type === 'streetlamp' || sc.type === 'pole') {
              colRadius = 0.22;
            } else if (sc.type.includes('sign')) {
              colRadius = 0.26;
            } else if (sc.type.includes('tree') || sc.type.includes('pine') || sc.type.includes('palm') || sc.type === 'bush') {
              colRadius = 0.32;
            }

            const dx = p.x - sc.offset;
            const absDx = Math.abs(dx);

            if (absDx < colRadius) {
              // COLISÃO SUAVE COM CENÁRIO: EMPURRA O CARRO SUAVEMENTE PARA A DIREÇÃO OPOSTA
              const overlap = colRadius - absDx;
              const pushDir = (dx >= 0) ? 1 : -1;

              // Impulso lateral suave (não violento, amortecido organicamente via bumpVelX)
              p.bumpVelX = pushDir * (0.38 + overlap * 0.28);
              p.x = Math.max(-2.25, Math.min(2.25, p.x + pushDir * (0.02 + overlap * 0.30)));

              // Perda moderada de velocidade por atrito/raspagem
              p.speed = Math.max(30, p.speed - 5.0);

              if (p.sceneryCollisionCooldown <= 0) {
                this.audio.playCrash();
                this.vibrate(45);
                p.sceneryCollisionCooldown = 0.24;
                this.shake = Math.max(this.shake, 1.4);
              }

              // Efeitos visuais: faíscas metálicas ou lascas/folhagens no ponto de contato
              const contactX = (p.x + sc.offset) * 0.5;
              const isFoliage = (sc.type.includes('tree') || sc.type.includes('pine') || sc.type.includes('palm') || sc.type === 'bush');
              const pCol = isFoliage ? '#15803D' : (this.envCur && this.envCur.night > 0.28 ? '#FFE082' : '#CBD5E1');

              for (let k = 0; k < 6; k++) {
                this.particlePool.spawn(
                  contactX, -0.06, p.z,
                  (Math.random() - 0.5) * 1.3 + pushDir * 0.40,
                  -Math.random() * 0.70,
                  0.22 + Math.random() * 0.16,
                  pCol
                );
              }

              hitScenery = true;
              break;
            }
          }

          if (hitScenery) break;
        }
      }

      this.particlePool.update(dt);
      this.input.clearPulses();
    }

    registerCarFinish(car, dt, stepZ, targetDist = null) {
      if (car.finished || car.finishRank > 0) return;
      car.finished = true;

      const finishTarget = targetDist || (car.nextLapTarget ? (car.nextLapTarget - this.track.totalLength) : (START_LINE_Z + TOTAL_LAPS * this.track.totalLength));
      const prevDist = car.totalDistance - stepZ;
      const distInFrame = Math.max(0.001, car.totalDistance - prevDist);
      const distToTarget = Math.max(0, finishTarget - prevDist);
      const fraction = Math.max(0, Math.min(1, distToTarget / distInFrame));
      car.finishTime = Math.max(0.001, (this.raceTimer - dt) + fraction * dt);

      if (!this.finishOrder) this.finishOrder = [];
      if (!this.finishOrder.includes(car)) {
        this.finishOrder.push(car);
        // Garante ordenação inequívoca por tempo de chegada exato (sub-frame)
        this.finishOrder.sort((a, b) => a.finishTime - b.finishTime);
        for (let i = 0; i < this.finishOrder.length; i++) {
          this.finishOrder[i].finishRank = i + 1;
        }
      }
    }

    getRankedCars() {
      if (!this.cachedRankedCars || this.cachedRankedCars.length !== this.cars.length) {
        this.cachedRankedCars = new Array(this.cars.length);
      }
      for (let i = 0; i < this.cars.length; i++) {
        this.cachedRankedCars[i] = this.cars[i];
      }
      this.cachedRankedCars.sort((a, b) => {
        if (a.finishRank && b.finishRank) return a.finishRank - b.finishRank;
        if (a.finishRank) return -1;
        if (b.finishRank) return 1;
        if (a.finishTime > 0 && b.finishTime > 0) return a.finishTime - b.finishTime;
        if (a.finishTime > 0) return -1;
        if (b.finishTime > 0) return 1;
        if (!!a.eliminated !== !!b.eliminated) return a.eliminated ? 1 : -1;
        if (a.laps !== b.laps) return b.laps - a.laps;
        return b.totalDistance - a.totalDistance;
      });
      return this.cachedRankedCars;
    }

    initFinishFireworks(rank, isPreFinish = false, appendWave = false) {
      if (!this.finishFireworks) this.finishFireworks = [];
      if (!this.finishConfetti) this.finishConfetti = [];
      if (!isPreFinish || appendWave) {
        this.finishFireworks = this.finishFireworks.filter(f => f.life > 0);
      } else {
        this.finishFireworks = [];
        this.finishConfetti = [];
      }

      const colors = ['#FFD700', '#00E5FF', '#FF3D71', '#00E676', '#FF9100', '#E040FB', '#FFEA00', '#38BDF8'];
      const bursts = appendWave ? 4 : (isPreFinish ? 7 : (rank <= 3 ? 10 : 7));
      if (!this.finishBurstFlashes) this.finishBurstFlashes = [];
      if (isPreFinish && !appendWave) this.finishBurstFlashes = [];
      const colorOffset = Math.floor(Math.random() * colors.length);
      for (let b = 0; b < bursts; b++) {
        const cx = 34 + Math.random() * (INTERNAL_WIDTH - 68);
        const cy = 18 + Math.random() * 58;
        const delay = b < 3 ? (b * 0.06) : (b * 0.22);
        const col = colors[(b + colorOffset) % colors.length];
        const col2 = colors[(b + colorOffset + 3) % colors.length];
        this.finishBurstFlashes.push({ x: cx, y: cy, delay, life: 0.26, maxLife: 0.26, color: col, r: 16 + Math.random() * 10 });
        // Anel externo (crisântemo) + anel interno contrastante
        const outerCount = 24;
        for (let i = 0; i < outerCount; i++) {
          const ang = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
          const spd = 34 + Math.random() * 28;
          this.finishFireworks.push({
            x: cx, y: cy, px: cx, py: cy, px2: cx, py2: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            delay,
            life: 1.15,
            maxLife: 1.15,
            color: (i % 3 === 0) ? col2 : col,
            size: (i % 2 === 0) ? 2.4 : 1.7,
            twinkle: (i % 2 === 0)
          });
        }
        const innerCount = 12;
        for (let i = 0; i < innerCount; i++) {
          const ang = (i / innerCount) * Math.PI * 2 + 0.25;
          const spd = 15 + Math.random() * 14;
          this.finishFireworks.push({
            x: cx, y: cy, px: cx, py: cy, px2: cx, py2: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            delay,
            life: 0.90,
            maxLife: 0.90,
            color: col2,
            size: 1.6,
            twinkle: true
          });
        }
      }

      // Explosões de confetes direto no ar sobre o pórtico de chegada + chuva contínua
      if (!appendWave) {
        const confCount = isPreFinish ? 85 : 95;
        for (let c = 0; c < confCount; c++) {
          const isBurst = c < 50;
          const bx = isBurst ? (INTERNAL_WIDTH * (0.28 + (c % 3) * 0.22) + (Math.random() - 0.5) * 24) : Math.random() * INTERNAL_WIDTH;
          const by = isBurst ? (26 + Math.random() * 44) : (-6 - Math.random() * 60);
          this.finishConfetti.push({
            x: bx,
            y: by,
            vx: isBurst ? ((Math.random() - 0.5) * 65) : ((Math.random() - 0.5) * 28),
            vy: isBurst ? (-18 + Math.random() * 52) : (42 + Math.random() * 48),
            w: 2.2 + Math.random() * 2.4,
            h: 1.3 + Math.random() * 1.5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 11,
            color: colors[c % colors.length]
          });
        }
      }
    }

    updateFinishFireworks(dt) {
      if (this.finishBurstFlashes) {
        for (let i = 0; i < this.finishBurstFlashes.length; i++) {
          const fl = this.finishBurstFlashes[i];
          if (fl.delay > 0) fl.delay -= dt;
          else if (fl.life > 0) fl.life -= dt;
        }
      }
      if (this.finishFireworks) {
        for (let i = 0; i < this.finishFireworks.length; i++) {
          const fw = this.finishFireworks[i];
          if (fw.delay > 0) {
            fw.delay -= dt;
            continue;
          }
          if (fw.life > 0) {
            fw.px2 = fw.px;
            fw.py2 = fw.py;
            fw.px = fw.x;
            fw.py = fw.y;
            fw.x += fw.vx * dt;
            fw.y += fw.vy * dt;
            fw.vx *= (1 - 1.15 * dt);
            fw.vy += 30 * dt;
            fw.life -= dt;
          }
        }
      }
      if (this.finishConfetti) {
        for (let i = 0; i < this.finishConfetti.length; i++) {
          const cf = this.finishConfetti[i];
          cf.x += (cf.vx + Math.sin(cf.rot * 2) * 10) * dt;
          cf.y += cf.vy * dt;
          cf.rot += cf.vrot * dt;
          if (cf.y > INTERNAL_HEIGHT + 8) {
            cf.y = -6;
            cf.x = Math.random() * INTERNAL_WIDTH;
          }
        }
      }
    }

    finishRace() {
      this.state = (this.gameMode === 'TIME_TRIAL') ? 'RACE_RESULT' : 'RACE_TIMES';
      this.isQualifying = false;
      this.qualifiedGridPos = 0;
      this.qualifiedLapTime = 0;
      this.mirrorTrack = false;
      this.newlyUnlockedAchievements = [];
      this.currentCameraDepth = CAMERA_DEPTH;
      this.audio.silenceEffects();
      this.audio.musicPlaying = false;
      this.audio.playBeep(523, 0.2);
      setTimeout(() => this.audio.playBeep(659, 0.2), 200);
      setTimeout(() => this.audio.playBeep(880, 0.4), 400);

      const ranked = this.getRankedCars();
      this.lastRacePositions = ranked;

      let playerFinishPos = -1;
      let playerCarRef = null;
      for (let pos = 0; pos < ranked.length; pos++) {
        const car = ranked[pos];
        const pts = (pos < F1_POINTS.length) ? F1_POINTS[pos] : 0;
        car.racePos = pos + 1;
        car.racePoints = pts;
        if (car.isPlayer) {
          playerFinishPos = pos;
          playerCarRef = car;
          const curTrack = TRACK_DEFINITIONS[this.trackIndex];
          if (curTrack && typeof TrackRecords !== 'undefined') {
            TrackRecords.update(curTrack.id, this.bestLapTime, pos + 1, this.player.driverName, this._getCleanCarName(this.player));
          }
        }
        if (this.gameMode === 'CHAMPIONSHIP') {
          this.championshipPoints[car.id] += pts;
          if (car.isPlayer && this.diffMode === 'NORMAL') {
            const pRank = pos + 1;
            let prize = 1000;
            if (pRank === 1) prize = 10000;
            else if (pRank === 2) prize = 8000;
            else if (pRank === 3) prize = 6000;
            else if (pRank <= 6) prize = 4000;
            else if (pRank <= 10) prize = 2500;
            const mult = this.getChampionshipPrizeMultiplier();
            prize = Math.round((prize * mult) / 100) * 100;
            this.lastPrizeMoney = prize;
            this.playerCredits = (this.playerCredits || 0) + prize;
          }
        }
      }
      if (this.gameMode === 'CHAMPIONSHIP' && this.stageObjective && playerFinishPos >= 0) {
        const pRank = playerFinishPos + 1;
        let ok = false;
        if (this.stageObjective.type === 'PODIUM') ok = (pRank <= 3);
        else if (this.stageObjective.type === 'TOP10') ok = (pRank <= 10);
        else if (this.stageObjective.type === 'OVERTAKES') ok = (this.overtakesCount >= 8);
        this.stageObjective.done = ok;
        if (ok && this.diffMode === 'NORMAL') {
          this.lastObjectiveBonus = this.stageObjective.reward;
          this.playerCredits = (this.playerCredits || 0) + this.stageObjective.reward;
        }
        if (this.seasonRivalIndex >= 1) {
          const rivalCar = ranked.find(c => c.id === this.seasonRivalIndex);
          if (rivalCar && rivalCar.racePos > pRank) {
            this.rivalBeaten = true;
            if (this.diffMode === 'NORMAL') {
              this.lastRivalBonus = 1000;
              this.playerCredits = (this.playerCredits || 0) + 1000;
            }
          }
        }
      }
      if (playerCarRef && typeof CareerStats !== 'undefined') {
        const isRain = !!(this.envCur && this.envCur.s && this.envCur.s.rain > 0.25);
        const km = (this.track ? (this.track.totalLength / 1000) * TOTAL_LAPS : 0);
        let isChampWin = false;
        if (this.gameMode === 'CHAMPIONSHIP' && this.seasonSchedule && this.seasonSchedule.length > 0 && this.seasonStage >= (this.seasonSchedule.length - 1)) {
          const overall = this.cars.map(c => ({
            car: c,
            points: this.championshipPoints[c.id] || 0
          })).sort((a, b) => b.points - a.points);
          isChampWin = !!(overall[0] && overall[0].car && overall[0].car.isPlayer);
          const pOverallRank = overall.findIndex(o => o.car.isPlayer) + 1;
          const cupObj = (typeof REGIONAL_CUPS !== 'undefined') ? REGIONAL_CUPS.find(c => c.id === this.champSubMode) : null;
          const modeLabel = cupObj ? cupObj.name : (this.customChampionship ? 'TORNEIO CUSTOM' : 'CAMPEONATO LH44 BR');
          this.saveTrophyEntry({
            date: new Date().toLocaleDateString('pt-BR'),
            mode: modeLabel,
            car: playerCarRef.model ? playerCarRef.model.name : 'CARRO',
            color: playerCarRef.bodyColor || '#FFD700',
            rank: pOverallRank,
            points: this.championshipPoints[0] || 0
          });
        }
        const res = CareerStats.recordRace({
          rank: playerFinishPos + 1,
          km,
          isRain,
          startPos: (this.qualifiedGridPos > 0 ? this.qualifiedGridPos : 20),
          carId: playerCarRef.model ? playerCarRef.model.id : '',
          isChampion: isChampWin
        });
        this.newlyUnlockedAchievements = res.newlyUnlocked || [];
      }
      if (this.isOnlineRace && this.onlineChampMode && this.netplay && this.netplay.role === 'HOST') {
        this.netplay.updateMeta({
          championshipPoints: {
            bots: this.championshipPoints.slice(1, 19),
            host: this.championshipPoints[0] || 0,
            guest: this.championshipPoints[19] || 0
          }
        });
      }
    }

    // ==========================================
    // RENDERIZAÇÃO GRÁFICA 2.5D ARCADE HD
    // ==========================================
    render() {
      const ctx = this.ctx;
      const def = TRACK_DEFINITIONS[this.trackIndex];

      ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
      ctx.imageSmoothingEnabled = true;

      ctx.save();

      if (this.cameraRoll !== 0 || this.shake > 0) {
        ctx.translate(INTERNAL_WIDTH / 2, INTERNAL_HEIGHT / 2);
        ctx.rotate(this.cameraRoll);
        if (this.shake > 0) {
          ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        }
        ctx.translate(-INTERNAL_WIDTH / 2, -INTERNAL_HEIGHT / 2);
      }

      this.renderSky(ctx, def);

      const horizonY = this.getHorizonY(def);

      // Fundo base de terreno de acordo com o clima/horário ativo (verde em dia, branco em neve, etc.)
      const baseGrassDark = (this.segColDark && this.segColDark.grass) ? this.segColDark.grass : def.colors.grassDark;
      const baseGrassLight = (this.segColLight && this.segColLight.grass) ? this.segColLight.grass : def.colors.grassLight;
      const gKey = baseGrassDark + '|' + baseGrassLight;
      if (!this._groundGradCache || this._groundGradKey !== gKey) {
        const gGrad = ctx.createLinearGradient(0, 0, 0, 44);
        gGrad.addColorStop(0, baseGrassLight);
        gGrad.addColorStop(1, baseGrassDark);
        this._groundGradCache = gGrad;
        this._groundGradKey = gKey;
      }
      ctx.save();
      ctx.translate(0, horizonY);
      ctx.fillStyle = this._groundGradCache;
      ctx.fillRect(-20, 0, INTERNAL_WIDTH + 40, INTERNAL_HEIGHT - horizonY + 20);
      // Faixas finas em perspectiva continuando o relevo até a orla/horizonte
      ctx.fillStyle = baseGrassLight;
      ctx.globalAlpha = 0.34;
      ctx.fillRect(-20, 4, INTERNAL_WIDTH + 40, 1.0);
      ctx.fillRect(-20, 10, INTERNAL_WIDTH + 40, 1.2);
      ctx.fillRect(-20, 18, INTERNAL_WIDTH + 40, 1.5);
      ctx.fillRect(-20, 28, INTERNAL_WIDTH + 40, 1.8);
      ctx.fillRect(-20, 40, INTERNAL_WIDTH + 40, 2.0);

      // Micro-silhuetas delicadas de árvores/arbustos distantes no vale (em paralaxe lenta, adaptadas ao clima)
      const gSpan = 160;
      const gShift = (((this.skyScroll || 0) * 0.24) % gSpan + gSpan) % gSpan;
      const shrubCol = (this.envCur && this.envCur.css && this.envCur.css.mountainFront)
        ? this.envCur.css.mountainFront
        : ((def && def.mountainColor) ? def.mountainColor : baseGrassDark);
      const drawMicroShrub = (sx, sy, sc) => {
        ctx.fillStyle = shrubCol;
        ctx.globalAlpha = 0.46;
        ctx.beginPath();
        ctx.arc(sx, sy - 1.2 * sc, 1.5 * sc, 0, Math.PI * 2);
        ctx.arc(sx - 1.4 * sc, sy - 0.5 * sc, 1.1 * sc, 0, Math.PI * 2);
        ctx.arc(sx + 1.4 * sc, sy - 0.5 * sc, 1.1 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#0B2412';
        ctx.fillRect(sx - 1.8 * sc, sy + 0.2 * sc, 3.6 * sc, 0.8 * sc);
      };
      for (let tile = -1; tile <= 3; tile++) {
        const bx = tile * gSpan - gShift;
        if (bx + gSpan < -20 || bx > INTERNAL_WIDTH + 20) continue;
        drawMicroShrub(bx + 18, 6.5, 0.85);
        drawMicroShrub(bx + 42, 4.5, 0.70);
        drawMicroShrub(bx + 76, 11.0, 1.00);
        drawMicroShrub(bx + 83, 12.0, 0.78);
        drawMicroShrub(bx + 118, 5.5, 0.75);
        drawMicroShrub(bx + 144, 9.0, 0.90);
      }
      ctx.restore();

      this.renderRoad(ctx, def);

      const isNight = this.envCur ? ((this.envCur.s.night || 0) > 0.28) : false;
      const isDusk = this.envCur ? ((this.envCur.s.dusk || 0) > 0.25) : false;

      // Neblina atmosférica sutil na linha do horizonte para profundidade (com cache por clima)
      const hazeKey = isNight ? 'N' : (isDusk ? 'D' : 'L');
      if (!this._hazeGradCache || this._hazeGradKey !== hazeKey) {
        const hazeGrad = ctx.createLinearGradient(0, INTERNAL_HEIGHT / 2 - 4, 0, INTERNAL_HEIGHT / 2 + 10);
        hazeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        hazeGrad.addColorStop(0.45, isNight ? 'rgba(0, 180, 216, 0.12)' : (isDusk ? 'rgba(255, 140, 80, 0.22)' : 'rgba(220, 242, 255, 0.22)'));
        hazeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        this._hazeGradCache = hazeGrad;
        this._hazeGradKey = hazeKey;
      }
      ctx.save();
      ctx.translate(0, horizonY - INTERNAL_HEIGHT / 2);
      ctx.fillStyle = this._hazeGradCache;
      ctx.fillRect(-20, INTERNAL_HEIGHT / 2 - 4, INTERNAL_WIDTH + 40, 14);
      ctx.restore();

      // Carro do Jogador projetado exatamente no mesmo espaço 3D da pista e dos rivais
      if (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN') {
        const steerLean = this.player.steerAngle || 0;
        const playerSeg = this.findSegment(this.player.z);
        const inTunnel = (playerSeg && !!playerSeg.tunnel);
        const nightIntensity = inTunnel ? 1.0 : (this.envCur ? (this.envCur.s.night || 0) : 0);
        const isNight = (nightIntensity > 0.28);
        const isDusk = this.envCur ? ((this.envCur.s.dusk || 0) > 0.22) : false;
        const isDark = isNight || isDusk || inTunnel || (def && (def.theme === 'NOITE' || def.theme === 'TARDE'));

        // Renderização do Carro Fantasma (Time Trial)
        if (this.gameMode === 'TIME_TRIAL' && this.bestGhostTrail && this.bestGhostTrail.length > 5 && (this.state === 'RACING' || this.state === 'COUNTDOWN')) {
          const ghost = this.getGhostSample(this.currentLapTime);
          if (ghost && this.player) {
            const relCamZ = this.shortestDeltaZ(ghost.z, (this.player.z - PLAYER_Z_OFFSET));
            if (relCamZ > CAMERA_DEPTH && relCamZ < 3200) {
              const gSeg = this.findSegment(ghost.z);
              const gPct = (ghost.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
              const gRoad = this.projectInterpolated(gSeg, gPct);
              const scale = PLAYER_Z_OFFSET / Math.max(1, relCamZ);
              const gW = PLAYER_CAR_W * scale;
              const gH = PLAYER_CAR_H * scale;
              const gX = gRoad.x + gRoad.w * ghost.x;
              const gY = gRoad.y - gH * (24 / 68);

              if (gW > 6 && gW < 240) {
                ctx.save();
                ctx.globalAlpha = 0.40;
                this.player.model.render(
                  ctx,
                  gX,
                  gY,
                  gW,
                  gH,
                  false,
                  ghost.steer || 0,
                  '#00E5FF',
                  {
                    isNitro: false,
                    wheelPhase: ghost.z * 0.035,
                    isNight: isDark,
                    speed: ghost.speed || 0
                  }
                );
                ctx.restore();
              }
            }
          }
        }

        if (this.finishingRace) {
          // Quando bandeirou e a câmera parou, o carro se afasta pela pista em perspectiva 3D realista
          const playerZ = this.wrapZ(this.player.z);
          const camOriginZ = this.finishCamOriginZ;
          const relCamZ = (playerZ >= camOriginZ) ? (playerZ - camOriginZ) : (this.track.totalLength - camOriginZ + playerZ);

          const pSeg = this.findSegment(playerZ);
          const pPct = (playerZ % SEGMENT_LENGTH) / SEGMENT_LENGTH;
          const cRoad = this.projectInterpolated(pSeg, pPct);

          const distScale = PLAYER_Z_OFFSET / Math.max(1, relCamZ);
          const carW = PLAYER_CAR_W * distScale;
          const carH = PLAYER_CAR_H * distScale;
          const carX = cRoad.x + cRoad.w * this.player.x;
          const carY = cRoad.y - carH * (24 / 68);

          if (isNight && carW > 10) {
            this.renderHeadlightBeams(ctx, carX, carY, steerLean, nightIntensity * distScale);
          }

          if (this.envCur && this.envCur.s.rain > 0.04) {
            this.renderWetReflection(ctx, carX, carY, carW, carH, false, this.envCur.s.rain);
          }

          this.player.model.render(
            ctx,
            carX,
            carY,
            carW,
            carH,
            false,
            steerLean,
            this.player.bodyColor,
            {
              isNitro: false,
              wheelPhase: this.player.z * 0.035,
              isNight: isDark,
              speed: this.player.speed
            }
          );
        } else {
          const pos = this.playerRenderPos || { x: INTERNAL_WIDTH / 2, y: INTERNAL_HEIGHT - 32 };
          const playerScreenX = pos.x;
          const playerScreenY = pos.y;

          if (isNight) {
            this.renderHeadlightBeams(ctx, playerScreenX, playerScreenY, steerLean, nightIntensity);
          }

          if (this.envCur && this.envCur.s.rain > 0.04) {
            this.renderWetReflection(ctx, playerScreenX, playerScreenY, PLAYER_CAR_W, PLAYER_CAR_H, this.player.isBraking, this.envCur.s.rain);
          }

          // Brilho vermelho das luzes de freio no asfalto (Noite/Tarde, mesmo em pista seca)
          if (isDark && this.player.isBraking) {
            ctx.save();
            ctx.fillStyle = 'rgba(255, 23, 68, 0.26)';
            ctx.beginPath();
            ctx.ellipse(playerScreenX - PLAYER_CAR_W * 0.24, playerScreenY + PLAYER_CAR_H * 0.34, PLAYER_CAR_W * 0.22, 4.5, 0, 0, Math.PI * 2);
            ctx.ellipse(playerScreenX + PLAYER_CAR_W * 0.24, playerScreenY + PLAYER_CAR_H * 0.34, PLAYER_CAR_W * 0.22, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          this.player.model.render(
            ctx,
            playerScreenX,
            playerScreenY,
            PLAYER_CAR_W,
            PLAYER_CAR_H,
            this.player.isBraking,
            steerLean,
            this.player.bodyColor,
            {
              isNitro: this.player.isNitro,
              wheelPhase: this.player.z * 0.035,
              isNight: isDark,
              speed: this.player.speed
            }
          );
        }

        // Rivais porta-a-porta levemente atrás do para-choque do jogador
        if (this.foregroundBots && this.foregroundBots.length > 0) {
          for (let i = 0; i < this.foregroundBots.length; i++) {
            const fb = this.foregroundBots[i];
            if (this.envCur && this.envCur.s.rain > 0.04) {
              this.renderWetReflection(ctx, fb.x, fb.y, fb.w, fb.h, fb.bot.isBraking, this.envCur.s.rain);
            }
            fb.bot.model.render(
              ctx,
              fb.x,
              fb.y,
              fb.w,
              fb.h,
              fb.bot.isBraking,
              fb.bot.steerAngle || 0,
              fb.bot.bodyColor,
              {
                isNitro: !!fb.bot.isNitro,
                wheelPhase: fb.bot.z * 0.035,
                isNight: isDark,
                speed: fb.bot.speed
              }
            );
            if (fb.w >= 14 && fb.bot.driverCode) {
              this.renderDriverBadge(ctx, fb.bot.driverCode, fb.x, fb.y - fb.h * 0.44, fb.w);
            }
          }
        }
      }

      this.renderParticles(ctx);

      if (this.player && this.state === 'RACING' && (this.player.isNitro || this.player.speed > this.getEffectiveMaxSpeed(this.player) * 0.78)) {
        this.renderSpeedLines(ctx);
      }
      ctx.restore();

      // HUD e Menus
      if (this.state === 'COUNTDOWN' || (this.state === 'RACING' && this.greenLightsTimer > 0)) {
        this.renderStartGantry(ctx);
      }

      if (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN') {
        this.renderHUD(ctx);
      }

      if (this.state === 'RACING' || this.state === 'COUNTDOWN' || this.state === 'PAUSED' || this.state === 'RESUME_COUNTDOWN') {
        this.renderWeatherFx(ctx);
      }

      // Efeito de Bandeirada: Câmera Parada e Fade out até a Classificação
      if (this.finishingRace) {
        ctx.save();
        const bannerBlink = Math.floor(performance.now() / 250) % 2 === 0;
        ctx.fillStyle = bannerBlink ? '#FFD700' : '#00E5FF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.strokeText('🏁 BANDEIRA QUADRICULADA! 🏁', INTERNAL_WIDTH / 2, 44);
        ctx.fillText('🏁 BANDEIRA QUADRICULADA! 🏁', INTERNAL_WIDTH / 2, 44);
        if (!this.finishConfirmed && (this.finishElapsed || 0) > 0.65) {
          const promptPulse = 0.65 + 0.35 * Math.sin(performance.now() / 200);
          ctx.globalAlpha = promptPulse;
          ctx.font = 'bold 6.5px monospace';
          ctx.lineWidth = 2.2;
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeText('PRESSIONE [ENTER], BOTÃO OU TOQUE PARA RESULTADOS', INTERNAL_WIDTH / 2, 58);
          ctx.fillText('PRESSIONE [ENTER], BOTÃO OU TOQUE PARA RESULTADOS', INTERNAL_WIDTH / 2, 58);
        }
        ctx.restore();

        if (this.finishFadeAlpha > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(0, 0, 0, ${this.finishFadeAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
          ctx.restore();
        }
      }

      if (this.isOnlineRace && (this.state === 'COUNTDOWN' || this.state === 'PAUSED') && this.netplay && this.netplay.meta && this.netplay.meta.status === 'RACING' && this.netplay.meta.raceSeq && this.netplay.meta.raceSeq !== this.onlineRaceSeq) {
        this.startOnlineRace();
        return;
      }

      if (this.state === 'TROPHY_ROOM') {
        this.renderTrophyRoom(ctx);
      } else if (this.state === 'MENU') {
        this.renderMenu(ctx);
      } else if (this.state === 'ONLINE_LOBBY') {
        this.renderOnlineLobby(ctx);
      } else if (this.state === 'MODE_SELECT') {
        this.renderModeSelect(ctx);
      } else if (this.state === 'TRACK_SELECT') {
        this.renderTrackSelect(ctx);
      } else if (this.state === 'CUSTOM_SCHEDULE_SELECT') {
        this.renderCustomScheduleSelect(ctx);
      } else if (this.state === 'CAR_SELECT') {
        this.renderCarSelect(ctx);
      } else if (this.state === 'COLOR_SELECT') {
        this.renderColorSelect(ctx);
      } else if (this.state === 'NAME_INPUT') {
        this.renderNameInput(ctx);
      } else if (this.state === 'RACE_SETUP') {
        this.renderRaceSetup(ctx);
      } else if (this.state === 'RESUME_COUNTDOWN') {
        this.renderResumeCountdown(ctx);
      } else if (this.state === 'PAUSED') {
        this.renderPauseMenu(ctx);
      } else if (this.state === 'SLOT_SELECT') {
        this.renderSlotSelect(ctx);
      } else if (this.state === 'SAVE_PROGRESS') {
        this.renderSaveProgress(ctx);
      } else if (this.state === 'DIFFICULTY_SELECT') {
        this.renderDifficultySelect(ctx);
      } else if (this.state === 'RACE_TIMES') {
        this.renderRaceTimes(ctx);
      } else if (this.state === 'RACE_RESULT') {
        this.renderRaceResult(ctx);
      } else if (this.state === 'CHAMPIONSHIP_STANDINGS') {
        this.renderChampionshipStandings(ctx);
      } else if (this.state === 'SEASON_UPGRADES') {
        this.renderUpgrades(ctx);
      } else if (this.state === 'CHAMPIONSHIP_RESULT') {
        this.renderChampionshipResult(ctx);
      } else if (this.state === 'ENDING_SCENE') {
        this.renderEndingScene(ctx);
      }

      // Notificação Arcade de Detecção de Gamepad / Joystick Nativo
      if (this.input && this.input.gamepadBannerTimer > 0) {
        ctx.save();
        const alpha = Math.min(1, this.input.gamepadBannerTimer * 1.6);
        ctx.globalAlpha = alpha;
        const bW = 270;
        const bH = 20;
        const bX = Math.round(INTERNAL_WIDTH / 2 - bW / 2);
        const bY = 7;
        ctx.fillStyle = 'rgba(6, 12, 24, 0.94)';
        ctx.fillRect(bX, bY, bW, bH);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bX, bY, bW, bH);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 7.5px monospace';
        const cleanName = (this.input.gamepadName || 'GAMESIR / CONTROLE NATIVO').slice(0, 32);
        ctx.fillText(`🎮 CONTROLE DETECTADO: ${cleanName}`, INTERNAL_WIDTH / 2, bY + 13);
        ctx.restore();
      }

      // Overlay de transição suave fade dos menus
      if (this.menuFadeAlpha > 0) {
        ctx.save();
        ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, Math.max(0, this.menuFadeAlpha))})`;
        ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
        ctx.restore();
      }

      // Contador de FPS em tempo real (Discreto e compacto no topo, sem invadir RPM ou velocímetro)
      if (this.showFPS) {
        ctx.save();
        ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
        const fpsVal = Math.round(this.fps);
        const fpsColor = fpsVal >= 55 ? '#69F0AE' : (fpsVal >= 30 ? '#FFD700' : '#FF5252');
        ctx.fillStyle = 'rgba(5, 8, 16, 0.70)';
        ctx.fillRect(4, 1.2, 28, 7.2);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.30)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(4, 1.2, 28, 7.2);
        ctx.font = 'bold 5.2px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = fpsColor;
        ctx.fillText(`${fpsVal} FPS`, 18, 4.8);
        ctx.restore();
      }
    }

    renderHeadlightBeams(ctx, px, py, steer, intensity = 1.0) {
      ctx.save();
      const tilt = steer * 14;
      const alpha = Math.min(1, Math.max(0, intensity));

      // Facho de iluminacao circular/oval no asfalto em frente ao carro do jogador
      const poolY = py - 30;
      const poolGrad = ctx.createRadialGradient(px + tilt * 0.5, poolY, 4, px + tilt * 0.5, poolY, 75);
      poolGrad.addColorStop(0, `rgba(255, 255, 235, ${(0.45 * alpha).toFixed(3)})`);
      poolGrad.addColorStop(0.35, `rgba(235, 248, 255, ${(0.26 * alpha).toFixed(3)})`);
      poolGrad.addColorStop(0.70, `rgba(195, 230, 255, ${(0.11 * alpha).toFixed(3)})`);
      poolGrad.addColorStop(1, 'rgba(180, 220, 255, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(px + tilt * 0.5, poolY, 68, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    getGhostSample(time) {
      if (!this.bestGhostTrail || this.bestGhostTrail.length === 0) return null;
      let low = 0, high = this.bestGhostTrail.length - 1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        if (this.bestGhostTrail[mid].t < time) low = mid + 1;
        else high = mid - 1;
      }
      const idx = Math.max(0, Math.min(this.bestGhostTrail.length - 1, low));
      return this.bestGhostTrail[idx];
    }

    renderWetReflection(ctx, x, y, w, h, isBraking, rainFactor) {
      if (rainFactor <= 0.04 || w < 7) return;
      ctx.save();
      const refH = Math.min(h * 0.45, 26);
      const refY = y + h * 0.44;
      const alpha = Math.min(0.32, rainFactor * 0.32);

      // Reflexo da silhueta do carro no chão molhado
      const refGrad = ctx.createLinearGradient(0, refY, 0, refY + refH);
      refGrad.addColorStop(0, `rgba(12, 18, 28, ${(alpha * 0.85).toFixed(3)})`);
      refGrad.addColorStop(0.4, `rgba(20, 28, 40, ${(alpha * 0.45).toFixed(3)})`);
      refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(x, refY + refH * 0.35, w * 0.42, refH * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Reflexo esticado das lanternas vermelhas no asfalto molhado
      const tailX1 = x - w * 0.28;
      const tailX2 = x + w * 0.28;
      const tailRefH = Math.min(h * 0.65, 36);
      const tailCol = isBraking ? 'rgba(255, 35, 10,' : 'rgba(235, 45, 25,';
      const tailGrad1 = ctx.createLinearGradient(0, refY, 0, refY + tailRefH);
      tailGrad1.addColorStop(0, `${tailCol} ${(alpha * (isBraking ? 1.0 : 0.65)).toFixed(3)})`);
      tailGrad1.addColorStop(1, `${tailCol} 0)`);
      ctx.fillStyle = tailGrad1;
      const barW = Math.max(1.5, w * 0.14);
      ctx.fillRect(tailX1 - barW * 0.5, refY, barW, tailRefH);
      ctx.fillRect(tailX2 - barW * 0.5, refY, barW, tailRefH);
      ctx.restore();
    }

    renderBotHeadlightBeams(ctx, x, y, w, h, steer, intensity = 1.0) {
      if (w <= 8 || h <= 4) return;
      ctx.save();
      const tilt = steer * w * 0.20;
      const alpha = Math.min(1, Math.max(0, intensity));

      // Facho de iluminacao circular/oval no asfalto em frente ao carro adversario
      const poolY = y - h * 0.35;
      const radiusX = Math.max(6, w * 0.65);
      const radiusY = Math.max(2, h * 0.28);
      const innerR = Math.min(2, radiusX * 0.2);
      const poolGrad = ctx.createRadialGradient(x + tilt, poolY, innerR, x + tilt, poolY, radiusX);
      poolGrad.addColorStop(0, `rgba(255, 252, 230, ${(0.38 * alpha).toFixed(3)})`);
      poolGrad.addColorStop(0.40, `rgba(230, 245, 255, ${(0.20 * alpha).toFixed(3)})`);
      poolGrad.addColorStop(1, 'rgba(190, 225, 255, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(x + tilt, poolY, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Métodos de céu/clima em js/sky_renderer.js e pista/cenários em js/road_renderer.js
    // HUD em js/hud_renderer.js | Menus e telas em js/menu_renderer.js
    scheduleNextFrame() {
      if (this._rafHandle) {
        cancelAnimationFrame(this._rafHandle);
        this._rafHandle = null;
      }
      if (this._timeoutHandle) {
        clearTimeout(this._timeoutHandle);
        this._timeoutHandle = null;
      }
      if (this.vsyncEnabled) {
        this._rafHandle = requestAnimationFrame(this.boundGameLoop);
      } else if (this.fpsLimit === 60) {
        const elapsed = performance.now() - this.lastRenderTime;
        const remain = Math.max(0, Math.floor((1000 / 60) - elapsed));
        this._timeoutHandle = setTimeout(this.boundGameLoop, remain);
      } else {
        this._timeoutHandle = setTimeout(this.boundGameLoop, 0);
      }
    }

    gameLoop(now) {
      try {
        if (!now) now = performance.now();

        // Limite de taxa de quadros (Ex: 60 FPS cravados em telas de 90Hz, 120Hz ou monitores rápidos)
        if (this.fpsLimit === 60) {
          const targetInterval = 1000 / 60; // 16.666ms
          const elapsed = now - this.lastRenderTime;
          // Margem de tolerância de 2.5ms para sincronia estável com ciclos de 120Hz/60Hz
          if (elapsed < targetInterval - 2.5) {
            return; // O bloco finally executará e agendará o próximo quadro de forma única e segura
          }
        }

        let frameTime = (now - this.lastTime) / 1000;
        if (frameTime > 0.067) frameTime = 0.067;
        if (frameTime < 0) frameTime = 0;
        this.lastTime = now;
        this.lastRenderTime = now;

        // Amostragem contínua de FPS com média móvel
        this.fpsFrames++;
        if (now - this.fpsLastTime >= 350) {
          this.fps = (this.fpsFrames * 1000) / (now - this.fpsLastTime);
          this.fpsFrames = 0;
          this.fpsLastTime = now;
        }

        this.accumulator = Math.min(this.accumulator + frameTime, this.fixedStep * 1.8);
        let steps = 0;
        while (this.accumulator >= this.fixedStep && steps < 2) {
          this.update(this.fixedStep);
          this.accumulator -= this.fixedStep;
          steps++;
        }
        if (steps >= 2) {
          this.accumulator = 0;
        }

        this.render();
      } catch (err) {
        console.error('LH44 GameLoop error:', err);
      } finally {
        this.scheduleNextFrame();
      }
    }
  }
