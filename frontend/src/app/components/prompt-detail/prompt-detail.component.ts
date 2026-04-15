import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PromptService, Prompt } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div *ngIf="prompt" class="detail-container">
      <h2>{{ prompt.title }}</h2>
      <div class="meta">
        <span class="badge view-badge">👁️ Views: {{ prompt.view_count }}</span>
        <span class="badge" [ngStyle]="{'background-color': getComplexityColor(prompt.complexity)}">Complexity: {{ prompt.complexity }} / 10</span>
      </div>
      <div class="content-box">
        <p>{{ prompt.content }}</p>
      </div>
      <a routerLink="/prompts" class="back-link">← Back to List</a>
    </div>
    <div *ngIf="!prompt && !error">Loading...</div>
    <div *ngIf="error" class="error">{{ error }}</div>
  `,
  styles: [`
    .detail-container { max-width: 800px; }
    .meta { display: flex; gap: 10px; margin-bottom: 20px; }
    .badge { padding: 5px 10px; border-radius: 15px; color: white; font-weight: bold; font-size: 14px; }
    .view-badge { background-color: #3b82f6; }
    .content-box { background: #f9f9f9; padding: 20px; border-radius: 8px; border: 1px solid #ddd; font-family: monospace; white-space: pre-wrap; margin-bottom: 20px; }
    .back-link { color: #0066cc; text-decoration: none; }
    .error { color: red; font-weight: bold; }
  `]
})
export class PromptDetailComponent implements OnInit {
  prompt: Prompt | null = null;
  error: string = '';

  constructor(
    private route: ActivatedRoute,
    private promptService: PromptService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.promptService.getPrompt(id).subscribe({
        next: (data) => this.prompt = data,
        error: (err) => this.error = 'Failed to load prompt'
      });
    }
  }

  getComplexityColor(complexity: number): string {
    if (complexity <= 3) return 'green';
    if (complexity <= 7) return 'orange';
    return 'red';
  }
}
