import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule],
  template: `
    <nav style="padding: 1rem; background-color: #f5f5f5; border-bottom: 1px solid #ddd;">
      <h2>AI Prompt Library <span style="font-size: 14px; font-weight: normal; color: gray;">| View tracking with Redis</span></h2>
      <a routerLink="/prompts" style="margin-right: 15px;">List Prompts</a>
      <a routerLink="/add-prompt">Add Prompt</a>
    </nav>
    <div style="padding: 20px;">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  title = 'frontend';
}
