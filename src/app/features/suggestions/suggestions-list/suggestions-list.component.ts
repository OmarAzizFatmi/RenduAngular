import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';
import { SuggestionService } from '../../../core/services/suggestion.service';
import { NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-suggestions-list',
  templateUrl: './suggestions-list.component.html',
  styleUrls: ['./suggestions-list.component.css']
})
export class SuggestionsListComponent {
  searchText: string = '';

  suggestions: Suggestion[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private suggestionService: SuggestionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadSuggestions();

      this.router.events
        .pipe(filter(e => e instanceof NavigationEnd))
        .subscribe(e => {
          const nav = e as NavigationEnd;
          if (nav.urlAfterRedirects === '/suggestions' || nav.urlAfterRedirects.startsWith('/suggestions?')) {
            this.loadSuggestions();
          }
        });
    }
  }

  private loadSuggestions(): void {
    this.suggestionService.getSuggestionsList().subscribe(data => {
      this.suggestions = data;
    });
  }

  filterSuggestions(): Suggestion[] {
    const search = this.searchText.toLowerCase();
    return this.suggestions.filter(s =>
      s.title.toLowerCase().includes(search) ||
      s.category.toLowerCase().includes(search)
    );
  }

  goToDetails(id: number) {
    this.router.navigate([id], { relativeTo: this.route });
  }

  goToAdd(): void {
    this.router.navigate(['new'], { relativeTo: this.route });
  }

  goToEdit(id: number): void {
    this.router.navigate(['edit', id], { relativeTo: this.route });
  }

  deleteSuggestion(id: number): void {
    this.suggestionService.deleteSuggestion(id).subscribe(() => {
      this.loadSuggestions();
    });
  }

  likeSuggestion(s: Suggestion): void {
    this.suggestionService.updateNbLikes(s.id).subscribe(() => {
      s.nbLikes = s.nbLikes + 1;
    });
  }
}
