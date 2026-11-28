class Timer {
	constructor(x, multi=1000) {
    this.point = 0;
    this._max = x * multi;
    this.save_max = x;
    this.isPause = false;
    this.multi = multi;
    this.reset();
  }

  set max(x) {
    this._max = x * this.multi;
  }

  check(loop=false) {
    if (this.isPause) return false;
    if ((this.point - Date.now()) > 0) return false;

    if (loop) this.reset();
    return true;
  }

  delta() {
    if (this.isPause)
      return Math.min(Math.max(this.save_point / this._max, 0), 1);
    return Math.min(Math.max(Math.max(this.point - Date.now(), 0) / this._max, 0), 1);
  }
  
  count() {
    return ~~(Math.abs(this.point - Date.now()) / this._max);
  }

  reset(x=0) {
    if (!x) this.point = Date.now() + this._max;
    else this.point = Date.now() + x * this._max;
  }

  pause() {
    this.isPause = true;
    this.save_point = this.point - Date.now();
  }

  resume() {
    this.isPause = false;
    this.point = Date.now() + this.save_point;
    delete this.save_point;
  }
}

export default Timer;
