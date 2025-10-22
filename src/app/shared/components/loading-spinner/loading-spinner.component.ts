import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="containerClasses()">
      @if (overlay) {
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-white p-6 rounded-lg shadow-lg">
            <div [class]="spinnerClasses()"></div>
            @if (message) {
              <p class="mt-2 text-gray-600 text-center">{{ message }}</p>
            }
          </div>
        </div>
      } @else {
        <div class="flex items-center justify-center">
          <div [class]="spinnerClasses()"></div>
          @if (message) {
            <span class="ml-2 text-gray-600">{{ message }}</span>
          }
        </div>
      }
    </div>
  `,
  styles: []
})
export class LoadingSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color: 'primary' | 'secondary' | 'white' = 'primary';
  @Input() message = '';
  @Input() overlay = false;
  @Input() centered = true;

  private readonly sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  private readonly colorClasses = {
    primary: 'border-blue-600',
    secondary: 'border-gray-600',
    white: 'border-white'
  };

  containerClasses = computed(() => {
    const base = '';
    const centered = this.centered ? 'flex items-center justify-center' : '';
    return [base, centered].filter(Boolean).join(' ');
  });

  spinnerClasses = computed(() => {
    const base = 'animate-spin rounded-full border-2 border-t-transparent';
    const size = this.sizeClasses[this.size];
    const color = this.colorClasses[this.color];
    
    return [base, size, color].join(' ');
  });
}