import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, combineLatest, map, shareReplay, switchMap } from 'rxjs';
import { Attendance, Party, ReviewRequest, Venue } from '../../core/models/party.model';
import { ReviewService } from '../../core/services/review.service';
import { toErrorMessage } from '../../core/utils/http-error';
import { PartyCard } from '../../shared/components/party-card/party-card';
import { StarRating } from '../../shared/components/star-rating/star-rating';
import { AttendancesActions } from '../../store/attendances/attendances.actions';
import { attendancesFeature } from '../../store/attendances/attendances.reducer';
import { ReviewForm } from './review-form/review-form';

const PARTY_DURATION_MS = 6 * 60 * 60 * 1000;

interface AttendanceStats {
  total: number;
  venues: number;
  spent: number;
}

function isUpcoming(party: Party): boolean {
  return new Date(party.startsAt).getTime() + PARTY_DURATION_MS > Date.now();
}

function byStartTime(first: Party, second: Party): number {
  return first.startsAt.localeCompare(second.startsAt);
}

function summarize(attendances: Attendance[]): AttendanceStats {
  const venueIds = new Set(attendances.map((attendance) => attendance.party.venue.id));
  const spent = attendances.reduce((sum, attendance) => sum + attendance.party.price, 0);
  return { total: attendances.length, venues: venueIds.size, spent };
}

function uniqueVenues(parties: Party[]): Venue[] {
  const byId = parties.reduce(
    (venues, party) => venues.set(party.venue.id, party.venue),
    new Map<number, Venue>(),
  );
  return [...byId.values()];
}

@Component({
  selector: 'app-my-attendances',
  imports: [AsyncPipe, PartyCard, ReviewForm, StarRating],
  templateUrl: './my-attendances.html',
  styleUrl: './my-attendances.scss',
})
export class MyAttendances {
  private readonly store = inject(Store);
  private readonly reviewService = inject(ReviewService);
  private readonly reviewsRefresh$ = new BehaviorSubject<void>(undefined);

  private readonly parties$ = this.store
    .select(attendancesFeature.selectMyAttendances)
    .pipe(map((attendances) => attendances.map((attendance) => attendance.party)));

  protected readonly loading$ = this.store.select(attendancesFeature.selectLoading);
  protected readonly stats$ = this.store
    .select(attendancesFeature.selectMyAttendances)
    .pipe(map(summarize));
  protected readonly upcoming$ = this.parties$.pipe(
    map((parties) => parties.filter(isUpcoming).sort(byStartTime)),
  );
  protected readonly past$ = this.parties$.pipe(
    map((parties) => parties.filter((party) => !isUpcoming(party))),
  );

  protected readonly myReviews$ = this.reviewsRefresh$.pipe(
    switchMap(() => this.reviewService.getMine()),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  protected readonly venuesToReview$ = combineLatest([this.past$, this.myReviews$]).pipe(
    map(([parties, reviews]) => {
      const reviewedIds = new Set(reviews.map((review) => review.venue?.id));
      return uniqueVenues(parties).filter((venue) => !reviewedIds.has(venue.id));
    }),
  );

  protected readonly savingReview = signal(false);
  protected readonly reviewError = signal<string | null>(null);

  constructor() {
    this.store.dispatch(AttendancesActions.loadMine());
  }

  protected cancel(partyId: number): void {
    this.store.dispatch(AttendancesActions.cancel({ partyId }));
  }

  protected submitReview(venueId: number, request: ReviewRequest): void {
    this.savingReview.set(true);
    this.reviewError.set(null);
    this.reviewService.create(venueId, request).subscribe({
      next: () => {
        this.savingReview.set(false);
        this.reviewsRefresh$.next();
      },
      error: (error: unknown) => {
        this.savingReview.set(false);
        this.reviewError.set(toErrorMessage(error));
      },
    });
  }
}