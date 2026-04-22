function Slidely(selector, options = {}) {
    this.container = document.querySelector(selector);
    if (!this.container) {
        console.error(`Slidely: ${selector} does not exist`);
        return;
    }
    this.slides = Array.from(this.container.children);
    this.opt = Object.assign({ items: 1, loop: false }, options);
    this.currentIndex = 0;
    this._init();
}

Slidely.prototype._init = function () {
    this.container.classList.add("slidely-wrapper");
    this._createTrack();
    this._createNavigation();
};

Slidely.prototype._createTrack = function () {
    this.track = document.createElement("div");
    this.track.classList.add("slidely-track");
    this.slides.forEach((slide) => {
        slide.classList.add("slidely-slide");
        slide.style.flexBasis = `${100 / this.opt.items}%`;
        this.track.appendChild(slide);
    });
    this.container.appendChild(this.track);
};

Slidely.prototype._createNavigation = function () {
    this.prev = document.createElement("button");
    this.next = document.createElement("button");
    this.prev.classList.add("slidely-prev");
    this.next.classList.add("slidely-next");

    this.prev.textContent = "<";
    this.next.textContent = ">";

    this.container.appendChild(this.prev);
    this.container.appendChild(this.next);

    this.handlePrevClick = () => this._goToSlide(-1);
    this.handleNextClick = () => this._goToSlide(1);
    this.prev.addEventListener("click", this.handlePrevClick);
    this.next.addEventListener("click", this.handleNextClick);
};

Slidely.prototype._goToSlide = function (step) {
    if (this.opt.loop) {
        this.currentIndex =
            (this.currentIndex + step + this.slides.length) %
            this.slides.length;
    } else {
        this.currentIndex = Math.min(
            Math.max(0, this.currentIndex + step),
            this.slides.length - this.opt.items,
        );
    }
    this.offset = -(this.currentIndex * (100 / this.opt.items));

    this.track.style.transform = `translateX(${this.offset}%)`;
};

Slidely.prototype.destroy = function () {
    this.prev.removeEventListener("click", this.handlePrevClick);
    this.next.removeEventListener("click", this.handleNextClick);
    this.container.classList.remove("slidely-wrapper");
    this.track.classList.remove("slidely-track");
    this.slides.forEach((slide) => {
        slide.classList.remove("slidely-slide");
        slide.style.flexBasis = "";
    });
    this.container.removeChild(this.track);
    this.container.removeChild(this.prev);
    this.container.removeChild(this.next);
    this.container = null;
    this.track = null;
    this.slides = null;
    this.opt = null;
    this.currentIndex = null;
    this.handlePrevClick = null;
    this.handleNextClick = null;
};
