(function ($) {
    'use strict';

    class SVGPathAnimator {
        constructor(canvas, config = {}) {
            if (!canvas) return;
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d', { alpha: true });

            this.config = $.extend({
                radius: 20,
                margin: 0,
                strokeWidth: 2,
                glowIntensity: 15,
                trackOpacity: 0.1,
                colorBase: 200,
                hueAnimation: 0.5,
                speed: 0.002,
                trailLength: 0.2,
                cacheResolution: 500
            }, config);

            this.svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            this.pathLength = 0;
            this.cachedPoints = [];
            this.animationId = null;
            this.resizeTaskId = null;
            this.lastTime = 0;
            this.currentHue = this.config.colorBase;
            this.progress = 0;

            this.lastW = 0;
            this.lastH = 0;
            this.lastTime = 0;

            this.init();
        }

        init() {
            this.resizeObserver = new ResizeObserver(() => {
                if (this.resizeTaskId) cancelAnimationFrame(this.resizeTaskId);
                this.resizeTaskId = requestAnimationFrame(() => this.resize());
            });
            const parent = this.canvas.parentElement;
            if (parent) {
                this.resizeObserver.observe(parent);
                this.resize();
            }
            this.start();
        }

        destroy() {
            this.stop();
            if (this.resizeObserver) {
                this.resizeObserver.disconnect();
            }
        }

        generatePath() {
            const parent = this.canvas.parentElement;
            const w = parent.clientWidth;
            const h = parent.clientHeight;
            if (w < 1 || h < 1) return;

            const r = Math.min(this.config.radius, w / 2, h / 2);
            const m = this.config.margin;

            // Rounded rectangle path following the perimeter
            const d = `M ${r + m},${m} ` +
                `L ${w - r - m},${m} Q ${w - m},${m} ${w - m},${r + m} ` +
                `L ${w - m},${h - r - m} Q ${w - m},${h - m} ${w - r - m},${h - m} ` +
                `L ${r + m},${h - m} Q ${m},${h - m} ${m},${h - r - m} ` +
                `L ${m},${r + m} Q ${m},${m} ${r + m},${m} Z`;

            this.svgPath.setAttribute('d', d);
            this.pathLength = this.svgPath.getTotalLength();
            this.cachePoints();
        }

        cachePoints() {
            this.cachedPoints = [];
            const res = this.config.cacheResolution;
            if (this.pathLength <= 0) return;

            for (let i = 0; i <= res; i++) {
                const dist = (i / res) * this.pathLength;
                const point = this.svgPath.getPointAtLength(dist);
                this.cachedPoints.push({ x: point.x, y: point.y });
            }
        }

        getPoint(progress) {
            if (this.cachedPoints.length < 2) return { x: 0, y: 0 };
            const p = ((progress % 1) + 1) % 1;
            const index = p * (this.cachedPoints.length - 1);
            const i0 = Math.floor(index);
            const i1 = Math.ceil(index);
            const f = index - i0;
            const p0 = this.cachedPoints[i0];
            const p1 = this.cachedPoints[i1];
            if (!p1) return p0;
            return {
                x: p0.x + (p1.x - p0.x) * f,
                y: p0.y + (p1.y - p0.y) * f
            };
        }

        resize() {
            const parent = this.canvas.parentElement;
            const dpr = window.devicePixelRatio || 1;
            const w = Math.floor(parent.clientWidth);
            const h = Math.floor(parent.clientHeight);

            // Strict comparison to avoid jitter during scroll
            if (w === this.lastW && h === this.lastH) return;
            if (w < 1 || h < 1) return;

            this.lastW = w;
            this.lastH = h;

            this.canvas.width = Math.round(w * dpr);
            this.canvas.height = Math.round(h * dpr);
            this.canvas.style.width = `${Math.round(w)}px`;
            this.canvas.style.height = `${Math.round(h)}px`;

            this.ctx.setTransform(1, 0, 0, 1, 0, 0);
            this.ctx.scale(dpr, dpr);

            this.generatePath();
        }

        render(timestamp) {
            this.animationId = requestAnimationFrame((t) => this.render(t));
            if (!this.pathLength || this.cachedPoints.length < 2) return;

            // Handle first frame and calculate delta time (normalized to 60fps)
            if (!timestamp) return;
            if (!this.lastTime) {
                this.lastTime = timestamp;
                return;
            }
            let delta = (timestamp - this.lastTime) / 16.666;
            delta = Math.min(Math.max(delta, 0.1), 3); // Cap delta to avoid jumps
            this.lastTime = timestamp;

            const w = this.canvas.width / (window.devicePixelRatio || 1);
            const h = this.canvas.height / (window.devicePixelRatio || 1);
            this.ctx.clearRect(0, 0, w, h);

            this.currentHue = (this.currentHue + this.config.hueAnimation * delta) % 360;
            this.progress = (this.progress + this.config.speed * delta) % 1;

            // Draw Subtle Track
            this.ctx.beginPath();
            this.ctx.lineWidth = this.config.strokeWidth;
            this.ctx.strokeStyle = `hsla(${this.currentHue}, 70%, 50%, ${this.config.trackOpacity})`;
            for (let i = 0; i < this.cachedPoints.length; i++) {
                const p = this.cachedPoints[i];
                if (i === 0) this.ctx.moveTo(p.x, p.y);
                else this.ctx.lineTo(p.x, p.y);
            }
            this.ctx.stroke();

            // Draw Animated Glow Pulse
            this.ctx.globalCompositeOperation = 'lighter';
            const segments = 20;
            const trail = this.config.trailLength;

            for (let i = 0; i < segments; i++) {
                const opacity = (i / segments);
                const segStart = this.progress - (trail * (1 - i / segments));
                const segEnd = segStart + (trail / segments);

                const p1 = this.getPoint(segStart);
                const p2 = this.getPoint(segEnd);

                this.ctx.beginPath();
                this.ctx.lineWidth = this.config.strokeWidth * (0.5 + 0.5 * opacity);
                this.ctx.strokeStyle = `hsla(${this.currentHue}, 100%, 70%, ${opacity})`;

                if (i === segments - 1 && this.config.glowIntensity > 0) {
                    this.ctx.shadowBlur = this.config.glowIntensity;
                    this.ctx.shadowColor = `hsla(${this.currentHue}, 100%, 70%, 0.8)`;
                } else {
                    this.ctx.shadowBlur = 0;
                }

                this.ctx.moveTo(p1.x, p1.y);
                this.ctx.lineTo(p2.x, p2.y);
                this.ctx.stroke();
            }

            // Reset state fully to avoid flickering or bleeding
            this.ctx.globalCompositeOperation = 'source-over';
            this.ctx.shadowBlur = 0;
            this.ctx.shadowColor = 'transparent';
        }

        stop() {
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
                this.lastTime = 0;
            }
            if (this.resizeTaskId) {
                cancelAnimationFrame(this.resizeTaskId);
                this.resizeTaskId = null;
            }
        }

        start() {
            if (!this.animationId) {
                this.animationId = requestAnimationFrame((t) => this.render(t));
            }
        }
    }

    $(window).on('elementor/frontend/init', function () {
        elementorFrontend.hooks.addAction('frontend/element_ready/pxl_path_animation.default', function ($scope) {
            const $wrapper = $scope.find('.pxl-path-animation-wrapper');
            const canvas = $wrapper.find('canvas')[0];
            const config = $wrapper.data('config');
            const animator = new SVGPathAnimator(canvas, config);

            // Handle Elementor widget removal/re-render
            $scope.on('remove', () => animator.destroy());
        });
    });

})(jQuery);
