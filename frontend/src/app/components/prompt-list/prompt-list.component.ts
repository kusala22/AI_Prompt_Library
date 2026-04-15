import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PromptService, Prompt } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <h2>Prompt List</h2>
    <div class="prompt-grid">
      <div *ngFor="let prompt of prompts" class="prompt-card" [ngStyle]="{'border-left': '5px solid ' + getComplexityColor(prompt.complexity)}">
        <h3><a [routerLink]="['/prompts', prompt.id]">{{ prompt.title }}</a></h3>
        <p>Complexity: <span [ngStyle]="{'color': getComplexityColor(prompt.complexity), 'font-weight': 'bold'}">{{ prompt.complexity }} / 10</span></p>
      </div>
      <div *ngIf="prompts.length === 0">No prompts found.</div>
    </div>
  `,
  styles: [`
    .prompt-grid { display: grid; gap: 15px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
    .prompt-card { padding: 15px; border: 1px solid #ccc; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    .prompt-card h3 { margin-top: 0; }
  `]
})
export class PromptListComponent implements OnInit {
  prompts: Prompt[] = [];

  constructor(private promptService: PromptService) {}

  ngOnInit(): void {
    this.promptService.getPrompts().subscribe(data => {
      this.prompts = data;
    });
  }

  getComplexityColor(complexity: number): string {
    if (complexity <= 3) return 'green';
    if (complexity <= 7) return 'orange';
    return 'red';
  }
}
