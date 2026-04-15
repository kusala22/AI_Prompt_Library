import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PromptService } from '../../services/prompt.service';

@Component({
  selector: 'app-add-prompt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <h2>Add New Prompt</h2>
    <form [formGroup]="promptForm" (ngSubmit)="onSubmit()" class="prompt-form">
      
      <div class="form-group">
        <label for="title">Title</label>
        <input id="title" type="text" formControlName="title">
        <div *ngIf="promptForm.get('title')?.invalid && (promptForm.get('title')?.dirty || promptForm.get('title')?.touched)" class="error">
          <small *ngIf="promptForm.get('title')?.errors?.['required']">Title is required.</small>
          <small *ngIf="promptForm.get('title')?.errors?.['minlength']">Minimum 3 characters.</small>
        </div>
      </div>

      <div class="form-group">
        <label for="content">Content</label>
        <textarea id="content" formControlName="content" rows="6"></textarea>
        <div *ngIf="promptForm.get('content')?.invalid && (promptForm.get('content')?.dirty || promptForm.get('content')?.touched)" class="error">
          <small *ngIf="promptForm.get('content')?.errors?.['required']">Content is required.</small>
          <small *ngIf="promptForm.get('content')?.errors?.['minlength']">Minimum 20 characters.</small>
        </div>
      </div>

      <div class="form-group">
        <label for="complexity">Complexity (1-10)</label>
        <input id="complexity" type="number" formControlName="complexity" min="1" max="10">
        <div *ngIf="promptForm.get('complexity')?.invalid && (promptForm.get('complexity')?.dirty || promptForm.get('complexity')?.touched)" class="error">
          <small *ngIf="promptForm.get('complexity')?.errors?.['required']">Complexity is required.</small>
          <small *ngIf="promptForm.get('complexity')?.errors?.['min']">Must be at least 1.</small>
          <small *ngIf="promptForm.get('complexity')?.errors?.['max']">Cannot exceed 10.</small>
        </div>
      </div>

      <div *ngIf="serverError" class="error server-error">
        {{ serverError }}
      </div>

      <button type="submit" [disabled]="promptForm.invalid || isSubmitting">
        {{ isSubmitting ? 'Saving...' : 'Save Prompt' }}
      </button>
    </form>
  `,
  styles: [`
    .prompt-form { max-width: 500px; display: flex; flex-direction: column; gap: 15px; }
    .form-group { display: flex; flex-direction: column; }
    label { font-weight: bold; margin-bottom: 5px; }
    input, textarea { padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-size: 16px; }
    button { padding: 10px 15px; background-color: #0056b3; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; margin-top: 10px; }
    button:disabled { background-color: #cccccc; cursor: not-allowed; }
    .error { color: red; margin-top: 5px; display: flex; flex-direction: column; }
    .server-error { padding: 10px; background: #ffe6e6; border-radius: 4px; }
  `]
})
export class AddPromptComponent {
  promptForm: FormGroup;
  isSubmitting = false;
  serverError = '';

  constructor(
    private fb: FormBuilder,
    private promptService: PromptService,
    private router: Router
  ) {
    this.promptForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(20)]],
      complexity: [5, [Validators.required, Validators.min(1), Validators.max(10)]]
    });
  }

  onSubmit(): void {
    if (this.promptForm.valid) {
      this.isSubmitting = true;
      this.serverError = '';
      
      this.promptService.createPrompt(this.promptForm.value).subscribe({
        next: (res) => {
          this.router.navigate(['/prompts', res.id]);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.serverError = err.error?.errors ? JSON.stringify(err.error.errors) : 'An error occurred while saving.';
        }
      });
    }
  }
}
