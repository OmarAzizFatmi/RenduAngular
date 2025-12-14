import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Suggestion } from '../../../models/suggestion';
import { SuggestionService } from '../../../core/services/suggestion.service';

@Component({
  selector: 'app-suggestion-details',
  templateUrl: './suggestion-details.component.html',
  styleUrls: ['./suggestion-details.component.css']
})
export class SuggestionDetailsComponent {
  id: number | null = null;
  suggestion: Suggestion | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private suggestionService: SuggestionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;
    if (this.id !== null && Number.isNaN(this.id)) {
      this.id = null;
    }
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      const parsed = idParam ? Number(idParam) : null;

      if (parsed === null || Number.isNaN(parsed)) {
        this.id = null;
        this.suggestion = null;
        return;
      }

      this.id = parsed;
      this.suggestion = null;

      this.suggestionService.getSuggestionById(this.id).subscribe(data => {
        this.suggestion = data;
      });
    });
  }

  goBack(): void {
    this.router.navigate(['../'], { relativeTo: this.route });
  }

  goToEdit(): void {
    if (this.id === null) {
      return;
    }

    this.router.navigate(['../edit', this.id], { relativeTo: this.route });
  }

  deleteSuggestion(): void {
    if (this.id === null) {
      return;
    }

    this.suggestionService.deleteSuggestion(this.id).subscribe(() => {
      this.router.navigate(['../'], { relativeTo: this.route });
    });
  }
}
