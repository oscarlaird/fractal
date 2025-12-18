export class Complex {
  re: number;
  im: number;

  constructor(re: number, im: number) {
    this.re = re;
    this.im = im;
  }

  static get ZERO(): Complex {
    return new Complex(0, 0);
  }

  add(other: Complex): Complex {
    return new Complex(this.re + other.re, this.im + other.im);
  }

  sub(other: Complex): Complex {
    return new Complex(this.re - other.re, this.im - other.im);
  }

  mul(other: Complex): Complex {
    return new Complex(
      this.re * other.re - this.im * other.im,
      this.re * other.im + this.im * other.re
    );
  }

  square(): Complex {
    return new Complex(
      this.re * this.re - this.im * this.im,
      2 * this.re * this.im
    );
  }

  magnitudeSquared(): number {
    return this.re * this.re + this.im * this.im;
  }

  clone(): Complex {
    return new Complex(this.re, this.im);
  }
}

