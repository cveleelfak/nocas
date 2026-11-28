import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ReviewRequest, Venue } from '../../../core/models/party.model';
import { StarRating } from '../../../shared/components/star-rating/star-rating';

@Component({
  selector: 'app-review-form',
  imports: [ReactiveFormsModule, StarRating],
  templateUrl: './review-form.html',
  styleUrl: './review-form.scss',
})
export class ReviewForm {
  @Input({ required: true }) venue!: Venue;
  @Input() saving = false;
  @Output() submitted = new EventEmitter<ReviewRequest>();

  protected readonly rating = signal(0);
  protected readonly comment = new FormControl('', { nonNullable: true });

  protected setRating(value: number): void {
    this.rating.set(value);
  }

  protected submit(): void {
    if (this.rating() === 0) {
      return;
    }
    this.submitted.emit({ rating: this.rating(), comment: this.comment.value.trim() });
  }
}