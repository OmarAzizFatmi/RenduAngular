import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-suggestion-details',
  templateUrl: './suggestion-details.component.html',
  styleUrls: ['./suggestion-details.component.css']
})
export class SuggestionDetailsComponent {
  id: number | null = null;

  constructor(private route: ActivatedRoute) {
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? +param : null;
  }
}
