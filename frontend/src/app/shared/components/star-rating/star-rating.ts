import { Component, EventEmitter, Input, Output } from '@angular/core';

const MAX_STARS = 5;

@Component({
  selector: 'app-star-rating',
  templateUrl: './star-rating.html',
  styleUrl: './star-rating.scss',
})
export class StarRating {
  @Input() value = 0;
  @Input() interactive = false;
  @Output() changed = new EventEmitter<number>();

  protected readonly stars = Array.from({ length: MAX_STARS }, (_, index) => index + 1);

  protected isFilled(star: number): boolean {
    return star <= Math.round(this.value);
  }

  protected pick(star: number): void {
    this.changed.emit(star);
  }
}