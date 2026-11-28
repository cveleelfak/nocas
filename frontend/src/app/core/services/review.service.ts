import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Review, ReviewRequest } from '../models/party.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);

  getForVenue(venueId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${environment.apiUrl}/venues/${venueId}/reviews`);
  }

  getMine(): Observable<Review[]> {
    return this.http.get<Review[]>(`${environment.apiUrl}/reviews/mine`);
  }

  create(venueId: number, request: ReviewRequest): Observable<Review> {
    return this.http.post<Review>(`${environment.apiUrl}/venues/${venueId}/reviews`, request);
  }
}