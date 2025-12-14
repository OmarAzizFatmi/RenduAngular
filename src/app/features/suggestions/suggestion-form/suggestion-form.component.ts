import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SuggestionService } from '../../../core/services/suggestion.service';
import { Suggestion } from '../../../models/suggestion';

@Component({
  selector: 'app-suggestion-form',
  templateUrl: './suggestion-form.component.html',
  styleUrls: ['./suggestion-form.component.css']
})
export class SuggestionFormComponent {

  categories: string[] = [
    'Infrastructure et bâtiments',
    'Technologie et services numériques',
    'Restauration et cafétéria',
    'Hygiène et environnement',
    'Transport et mobilité',
    'Activités et événements',
    'Sécurité',
    'Communication interne',
    'Accessibilité',
    'Autre'
  ];

  id: number | null = null;
  isEditMode = false;
  existingNbLikes = 0;

  suggestionForm: FormGroup<{
    title: FormControl<string>;
    description: FormControl<string>;
    category: FormControl<string>;
    date: FormControl<string>;
    status: FormControl<string>;
  }>;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private service: SuggestionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.suggestionForm = this.fb.group({
      title: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(5),
        Validators.pattern(/^[A-Z][a-zA-Z]*$/)
      ]),
      description: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(30)
      ]),
      category: this.fb.nonNullable.control('', [Validators.required]),
      date: this.fb.nonNullable.control(this.toDateInputValue(new Date()), [Validators.required]),
      status: this.fb.nonNullable.control('en attente', [Validators.required])
    });

    this.suggestionForm.controls.date.disable();
    this.suggestionForm.controls.status.disable();
  }

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;
    if (this.id !== null && Number.isNaN(this.id)) {
      this.id = null;
    }
    this.isEditMode = this.id !== null;

    if (!this.isEditMode || this.id === null) {
      return;
    }

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.service.getSuggestionById(this.id).subscribe((data: Suggestion) => {
      this.existingNbLikes = data.nbLikes;
      this.suggestionForm.patchValue({
        title: data.title,
        description: data.description,
        category: data.category,
        date: this.toDateInputValue(new Date(data.date)),
        status: data.status
      });
    });
  }

  private toDateInputValue(d: Date): string {
    const year = d.getFullYear();
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  get title() {
    return this.suggestionForm.controls.title;
  }

  get description() {
    return this.suggestionForm.controls.description;
  }

  get category() {
    return this.suggestionForm.controls.category;
  }

  onSubmit(): void {
    if (this.suggestionForm.invalid) {
      this.suggestionForm.markAllAsTouched();
      return;
    }

    const value = this.suggestionForm.getRawValue();

    const payload: Omit<Suggestion, 'id'> = {
      title: value.title,
      description: value.description,
      category: value.category,
      date: new Date(value.date),
      status: value.status,
      nbLikes: 0
    };

    if (!this.isEditMode) {
      this.service.addSuggestion(payload).subscribe(() => {
        this.router.navigate(['/suggestions']);
      });
      return;
    }

    if (this.id === null) {
      return;
    }

    this.service.updateSuggestion(this.id, {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      date: payload.date,
      status: payload.status,
      nbLikes: this.existingNbLikes
    }).subscribe(() => {
      this.router.navigate(['/suggestions']);
    });
  }

  onCancel(): void {
    this.router.navigate(['/suggestions']);
  }
}
