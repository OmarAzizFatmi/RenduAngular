import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Suggestion } from '../../models/suggestion';

type SuggestionByIdResponse = {
  success: boolean;
  suggestion: Suggestion;
};

type CreateSuggestionResponse = {
  success: boolean;
  id: number;
};

@Injectable({
  providedIn: 'root'
})
export class SuggestionService {
  suggestionUrl = 'http://localhost:3000/suggestions';

  constructor(private http: HttpClient) {}

  getSuggestionsList(): Observable<Suggestion[]> {
    return this.http.get<Suggestion[]>(this.suggestionUrl);
  }

  getSuggestionById(id: number): Observable<Suggestion> {
    return this.http
      .get<SuggestionByIdResponse>(`${this.suggestionUrl}/${id}`)
      .pipe(map(r => r.suggestion));
  }

  deleteSuggestion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.suggestionUrl}/${id}`);
  }

  addSuggestion(suggestion: Omit<Suggestion, 'id'>): Observable<Suggestion> {
    return this.http
      .post<CreateSuggestionResponse>(this.suggestionUrl, suggestion)
      .pipe(map(r => ({ ...suggestion, id: r.id })));
  }

  updateSuggestion(id: number, suggestion: Partial<Suggestion>): Observable<Suggestion> {
    return this.http.put<Suggestion>(`${this.suggestionUrl}/${id}`, suggestion);
  }

  updateNbLikes(id: number): Observable<void> {
    return this.http
      .post<{ success: boolean; message: string }>(`${this.suggestionUrl}/${id}/like`, {})
      .pipe(map(() => undefined));
  }
}
