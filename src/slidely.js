function Slidely(selector, options = {}) {
    this.container = document.querySelector(selector);
    if (!this.container) {
        throw new Error(
            `Container element not found for selector: ${selector}`,
        );
    }
    this.slides = Array.from(this.container.children);
    this.opt = Object.assign(
        {
            items: 1,
            loop: false,
            speed: 300,
            nav: true,
            controls: true,
            controlsText: ["<", ">"],
            prevButton: null,
            nextButton: null,
            sliceBy: 1,
            autoPlay: false,
            autoPlayInterval: 3000,
            autoPlayHoverPause: true,
        },
        options,
    );
    this.currentIndex = this.opt.loop ? this.opt.items : 0;
    this.stepSize =
        this.opt.sliceBy === "page" ? this.opt.items : this.opt.sliceBy;
    this._init();
    this._updatePosition();
}

Slidely.prototype._init = function () {
    this.container.className = "slidely-wrapper";
    this._createContent();
    this._createTrack();
    this._createControls();
    this._createButtonCustom();
    if (this.opt.nav) {
        this._createNav();
    }
    if (this.opt.autoPlay) {
        this._startAutoPlay();
        if (this.opt.autoPlayHoverPause) {
            this.container.addEventListener("mouseenter", () =>
                this._stopAutoPlay(),
            );
            this.container.addEventListener("mouseleave", () =>
                this._startAutoPlay(),
            );
        }
    }
};

Slidely.prototype._startAutoPlay = function () {
    this.autoPlayTimer = setInterval(() => {
        if (!this.isAnimating) {
            this.moveControl(this.stepSize);
        }
    }, this.opt.autoPlayInterval);
};

Slidely.prototype._stopAutoPlay = function () {
    clearInterval(this.autoPlayTimer);
};
Slidely.prototype._createTrack = function () {
    this.track = document.createElement("div");
    this.track.className = "slidely-track";

    if (this.opt.loop) {
        const headClone = this.slides
            .slice(-this.opt.items)
            .map((slide) => slide.cloneNode(true));
        const tailClone = this.slides
            .slice(0, this.opt.items)
            .map((slide) => slide.cloneNode(true));

        this.slides = headClone.concat(this.slides.concat(tailClone));
    }
    this.slides.forEach((slide) => {
        slide.style.flex = `0 0 ${100 / this.opt.items}%`;
        slide.classList.add("slidely-slide");
        this.track.appendChild(slide);
    });

    this.content.appendChild(this.track);
};

Slidely.prototype._createControls = function () {
    if (!this.opt.controls) return;

    if (!this.opt.prevButton) {
        this.prevBtn = document.createElement("button");
        this.prevBtn.className = "slidely-prev";
        this.prevBtn.textContent =
            this.opt.controlsText[0].length < 5
                ? this.opt.controlsText[0]
                : "<";
        this.prevBtn.addEventListener("click", () =>
            this.moveControl(-this.stepSize),
        );
        this.content.appendChild(this.prevBtn);
    }

    if (!this.opt.nextButton) {
        this.nextBtn = document.createElement("button");
        this.nextBtn.className = "slidely-next";
        this.nextBtn.textContent =
            this.opt.controlsText[1].length < 5
                ? this.opt.controlsText[1]
                : ">";
        this.nextBtn.addEventListener("click", () =>
            this.moveControl(this.stepSize),
        );
        this.content.appendChild(this.nextBtn);
    }
};

Slidely.prototype._createButtonCustom = function () {
    if (this.opt.prevButton) {
        const prevBtn = document.querySelector(this.opt.prevButton);
        if (prevBtn) {
            prevBtn.addEventListener("click", () =>
                this.moveControl(-this.stepSize),
            );
        }
    }

    if (this.opt.nextButton) {
        const nextBtn = document.querySelector(this.opt.nextButton);
        if (nextBtn) {
            nextBtn.addEventListener("click", () =>
                this.moveControl(this.stepSize),
            );
        }
    }
};

Slidely.prototype._getSlideCount = function () {
    return this.slides.length - (this.opt.loop ? 2 * this.opt.items : 0);
};
Slidely.prototype._createNav = function () {
    this.navWrapper = document.createElement("div");
    this.navWrapper.className = "slidely-nav";

    const slideCount = this._getSlideCount();
    const pageCount = Math.ceil(slideCount / this.opt.items);

    for (let i = 0; i < pageCount; i++) {
        const navBtn = document.createElement("button");
        navBtn.className = "slidely-dot";
        if (i === 0) navBtn.classList.add("active");
        navBtn.addEventListener("click", () => {
            this.currentIndex = this.opt.loop
                ? i * this.opt.items + this.opt.items
                : i * this.opt.items;
            this._updatePosition();
        });

        this.navWrapper.appendChild(navBtn);
    }
    this.container.appendChild(this.navWrapper);
};

Slidely.prototype._createContent = function () {
    this.content = document.createElement("div");
    this.content.className = "slidely-content";

    this.container.appendChild(this.content);
};

Slidely.prototype.moveControl = function (step) {
    if (this.isAnimating) return;
    this.isAnimating = true;
    const maxIndex = Math.max(this.slides.length - this.opt.items, 0);
    this.currentIndex = Math.min(
        Math.max(this.currentIndex + step, 0),
        maxIndex,
    );

    setTimeout(() => {
        if (this.opt.loop) {
            const slideCount = this._getSlideCount();

            if (this.currentIndex < this.opt.items) {
                this.currentIndex += slideCount;
                this._updatePosition(true);
            } else if (this.currentIndex >= slideCount + this.opt.items) {
                this.currentIndex -= slideCount;
                this._updatePosition(true);
            }
        }
        this.isAnimating = false;
    }, this.opt.speed);
    this._updatePosition();
};
// 4 5 6 (clone) 1 2 3 | 4 5 6 (clone) 1 2 3
// 0 1 2 (clone) 3 4 5 | 6 7 8 (clone) 9 10 11
Slidely.prototype._updateNav = function () {
    let realIndex = this.currentIndex;
    if (this.opt.loop) {
        const slideCount = this.slides.length - 2 * this.opt.items;
        realIndex =
            (this.currentIndex - this.opt.items + slideCount) % slideCount;
    }
    const activePage = Math.floor(realIndex / this.opt.items);
    const dots = Array.from(this.navWrapper.children);
    dots.forEach((btn, idx) => {
        btn.classList.toggle("active", idx === activePage);
    });
};

Slidely.prototype._updatePosition = function (isInstant = false) {
    this.track.style.transition = isInstant
        ? "none"
        : `transform ${this.opt.speed}ms ease`;
    const offset = -(this.currentIndex * (100 / this.opt.items));
    this.track.style.transform = `translateX(${offset}%)`;
    if (this.opt.nav) {
        this._updateNav();
    }
};