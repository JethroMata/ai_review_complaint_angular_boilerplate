// src/app/_services/suggestion.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Subject } from 'rxjs';
import { Suggestion } from '@app/_models/suggestion';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SuggestionService {

  private openSuggestionSource = new Subject<Suggestion>();
  openSuggestion$ = this.openSuggestionSource.asObservable();

  constructor(private http: HttpClient) {}

  openFromTable(suggestion: Suggestion) {
    this.openSuggestionSource.next(suggestion);
  }

  getAll() {
    return this.http.get<Suggestion[]>(
      `${environment.apiUrl}/suggestions`
    ).pipe(
      map(suggestions => {
        // Remove any potential duplicates based on id
        const uniqueSuggestions = suggestions.filter((suggestion, index, self) =>
          index === self.findIndex(s => s.id === suggestion.id)
        );
        return uniqueSuggestions;
      }),
      catchError(error => {
        console.error('Error loading suggestions:', error);
        return throwError(() => error);
      })
    );
  }

  generateReply(id: number) {
    return this.http.post<{ reply: string }>(
      `${environment.apiUrl}/suggestions/${id}/reply`,
      {}
    ).pipe(
      catchError(error => {
        console.error('Error generating reply:', error);
        return throwError(() => error);
      })
    );
  }

  // New method to save reply
  saveReply(id: number, reply: string) {
    return this.http.post<{ success: boolean }>(
      `${environment.apiUrl}/suggestions/${id}/save-reply`,
      { reply }
    ).pipe(
      catchError(error => {
        console.error('Error saving reply:', error);
        return throwError(() => error);
      })
    );
  }
}