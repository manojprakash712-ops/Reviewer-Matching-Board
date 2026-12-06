import { Component } from '@angular/core';
import { ReviewerBoard } from './components/reviewer-board/reviewer-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReviewerBoard],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}