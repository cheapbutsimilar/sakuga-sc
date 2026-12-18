import { dom, stopVideo } from './browse.js';

// One observer per mounted collection. Only tiles in the margin own decoders.
// Releasing src (and resetting the media element) also cancels outstanding ranges.
export class Previews {
  constructor() {
    this.near = new Set();
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && target.isConnected && !this.closed) {
            this.near.add(target);
            this.sync(target);
          } else {
            this.release(target);
          }
        }
      },
      // A short lead-in for previews avoids two extra rows of
      // decoders in the compact wall at common desktop sizes.
      { rootMargin: '64px 0px' },
    );
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    const update = () => this.near.forEach((video) => this.sync(video));
    document.addEventListener('visibilitychange', update, options);
    document.addEventListener('viewerchange', update, options);
    window.addEventListener('pageshow', update, options);
    window.addEventListener('pagehide', () => this.near.forEach(stopVideo), options);
    // A browser that blocks even muted autoplay can retry on the first gesture.
    document.addEventListener('pointerdown', update, options);
  }

  observe(video) {
    video.muted = true;
    video.onplaying = () => video.classList.add('playing');
    video.onemptied = () => video.classList.remove('playing');
    video.onerror = () => {
      if (!this.near.has(video) || !video.hasAttribute('src')) return;
      if (video.dataset.original && video.dataset.src !== video.dataset.original) {
        video.dataset.src = video.dataset.original;
        video.removeAttribute('src');
        this.sync(video);
      }
    };
    this.observer.observe(video);
  }

  sync(video) {
    if (this.paused || document.hidden || dom.modal.open) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) {
      video.muted = true;
      video.src = video.dataset.src;
    }
    if (video.paused) video.play().catch(() => {});
  }

  setPaused(paused) {
    this.paused = paused;
    this.near.forEach((video) => this.sync(video));
  }

  release(video) {
    this.near.delete(video);
    video.classList.remove('playing');
    if (video.hasAttribute('src')) stopVideo(video);
  }

  remove(root) {
    for (const video of root.querySelectorAll('video.preview')) {
      this.observer.unobserve(video);
      this.release(video);
    }
    root.remove();
  }

  close() {
    this.closed = true;
    this.events.abort();
    this.observer.disconnect();
    this.near.forEach((video) => this.release(video));
  }
}
