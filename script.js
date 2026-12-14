/* ==========================================================================
   Rima Parvin & Shanavas — Ring Exchange Atelier Invitation
   ========================================================================== */

(function () {
  'use strict';

  const coverStage = document.getElementById('cover-stage');
  const invitationStage = document.getElementById('invitation-stage');
  const openInviteBtn = document.getElementById('open-invite-btn');
  const replayCoverBtn = document.getElementById('replay-cover-btn');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicPillLabel = document.getElementById('music-pill-label');
  const addCalendarBtn = document.getElementById('add-calendar-btn');
  const scenePhoto = document.getElementById('scene-photo');
  const bokehField = document.getElementById('bokeh-field');
  const toastEl = document.getElementById('toast');
  const bgMusic = document.getElementById('bg-music');

  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  let isOpened = false;
  let toastTimeout = null;

  /* ------------------------------------------------------------------------
     1. Ambient Golden Bokeh & Subtle Pointer Parallax
     ------------------------------------------------------------------------ */

  function createBokeh() {
    if (!bokehField) return;
    for (let i = 0; i < 24; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'bokeh-dot';
      const size = 4 + Math.random() * 8;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${20 + Math.random() * 80}%`;
      dot.style.animationDuration = `${8 + Math.random() * 10}s`;
      dot.style.animationDelay = `${-Math.random() * 14}s`;
      bokehField.appendChild(dot);
    }
  }

  function setupParallax() {
    if (!scenePhoto) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const nx = (event.clientX / window.innerWidth - 0.5) * -14;
        const ny = (event.clientY / window.innerHeight - 0.5) * -14;
        scenePhoto.style.setProperty('--px', `${nx.toFixed(1)}px`);
        scenePhoto.style.setProperty('--py', `${ny.toFixed(1)}px`);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     2. Background Song Player (i_guess_i_am_in_love.mpeg)
     ------------------------------------------------------------------------ */

  class BackgroundAudioPlayer {
    constructor(audioEl) {
      this.audio = audioEl;
      this.fadeTimer = null;
      this.currentVolume = 0.05;
    }

    clearFade() {
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }

    fadeTo(targetVolume, onDone) {
      if (!this.audio) return;
      this.clearFade();

      const step = 0.06;
      this.fadeTimer = window.setInterval(() => {
        const diff = targetVolume - this.currentVolume;
        if (Math.abs(diff) <= step) {
          this.currentVolume = targetVolume;
          this.audio.volume = targetVolume;
          this.clearFade();
          if (onDone) onDone();
          return;
        }
        this.currentVolume = Math.min(1, Math.max(0, this.currentVolume + Math.sign(diff) * step));
        this.audio.volume = this.currentVolume;
      }, 35);
    }

    start() {
      if (!this.audio) return;
      this.clearFade();
      this.audio.muted = false;
      this.currentVolume = 0.05;
      this.audio.volume = this.currentVolume;

      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.fadeTo(0.85);
            syncMusicUI(true);
          })
          .catch(() => {
            syncMusicUI(false);
            showToast('Tap Music Off to start audio');
          });
      } else {
        this.fadeTo(0.85);
        syncMusicUI(true);
      }
    }

    toggleMute() {
      if (!this.audio) return false;
      this.clearFade();

      if (this.audio.paused || this.audio.muted) {
        this.audio.muted = false;
        this.currentVolume = 0.85;
        this.audio.volume = this.currentVolume;
        const playPromise = this.audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
        return true;
      }

      this.audio.pause();
      return false;
    }

    stop() {
      if (!this.audio) return;
      this.fadeTo(0, () => {
        this.audio.pause();
        this.audio.currentTime = 0;
      });
    }
  }

  const audioPlayer = new BackgroundAudioPlayer(bgMusic);

  function syncMusicUI(active) {
    if (!musicToggleBtn) return;
    musicToggleBtn.classList.toggle('is-playing', active);
    musicToggleBtn.setAttribute('aria-pressed', String(active));
    if (musicPillLabel) {
      musicPillLabel.textContent = active ? 'Music On' : 'Music Off';
    }
  }

  /* ------------------------------------------------------------------------
     3. Gatefold Open / Close Choreography
     ------------------------------------------------------------------------ */

  function openInvitation() {
    if (isOpened) return;
    isOpened = true;

    openInviteBtn.classList.add('is-unlocking');
    audioPlayer.start();

    window.setTimeout(() => {
      coverStage.classList.add('is-open');
      invitationStage.classList.add('is-visible');
      invitationStage.setAttribute('aria-hidden', 'false');
    }, 320);
  }

  function closeInvitation() {
    if (!isOpened) return;
    isOpened = false;

    audioPlayer.stop();
    syncMusicUI(false);

    invitationStage.classList.remove('is-visible');
    invitationStage.setAttribute('aria-hidden', 'true');
    coverStage.classList.remove('is-open');
    openInviteBtn.classList.remove('is-unlocking');
  }

  if (openInviteBtn) {
    openInviteBtn.addEventListener('click', openInvitation);
  }

  if (replayCoverBtn) {
    replayCoverBtn.addEventListener('click', closeInvitation);
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      const playing = audioPlayer.toggleMute();
      syncMusicUI(playing);
    });
  }

  /* ------------------------------------------------------------------------
     4. Live Countdown (January 04, 2027 · 12:00 PM IST)
     ------------------------------------------------------------------------ */

  const eventDate = new Date('2027-01-04T12:00:00+05:30').getTime();

  function updateCountdown() {
    if (!cdDays || !cdHours || !cdMins || !cdSecs) return;
    const diff = eventDate - Date.now();

    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMins.textContent = '00';
      cdSecs.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMins.textContent = String(mins).padStart(2, '0');
    cdSecs.textContent = String(secs).padStart(2, '0');
  }

  /* ------------------------------------------------------------------------
     5. Add to Calendar (.ics Download) & Toast
     ------------------------------------------------------------------------ */

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-shown');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove('is-shown');
    }, 3000);
  }

  function downloadCalendarInvite() {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rima Parvin & Shanavas//Ring Exchange Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:rima-shanavas-ring-exchange-20270104@invitation',
      'DTSTAMP:20261214T103000Z',
      'DTSTART;TZID=Asia/Kolkata:20270104T120000',
      'DTEND;TZID=Asia/Kolkata:20270104T150000',
      'SUMMARY:Ring Exchange — Rima Parvin & Shanavas',
      'DESCRIPTION:With the blessings of God, join us for the Ring Exchange ceremony of Rima Parvin & Shanavas from 12:00 PM to 3:00 PM.',
      'LOCATION:Blanco Convention Centre',
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ];

    const blob = new Blob([icsLines.join('\r\n')], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Rima-Parvin-Shanavas-Ring-Exchange.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Calendar invite saved for 04 Jan 2027');
  }

  if (addCalendarBtn) {
    addCalendarBtn.addEventListener('click', downloadCalendarInvite);
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */

  createBokeh();
  setupParallax();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
})();
