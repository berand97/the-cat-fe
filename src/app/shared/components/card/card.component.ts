import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="cardClasses()">
      @if (title) {
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">{{ title }}</h3>
          @if (subtitle) {
            <p class="mt-1 text-sm text-gray-600">{{ subtitle }}</p>
          }
        </div>
      }
      
      <div [class]="contentClasses()">
        <ng-content></ng-content>
      </div>
      
      @if (hasFooter) {
        <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <ng-content select="[slot=footer]"></ng-content>
        </div>
      }
    </div>
  `,
  styles: []
})
export class CardComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() padding = true;
  @Input() shadow = true;
  @Input() border = true;
  @Input() rounded = true;
  @Input() hasFooter = false;
  @Input() customClass = '';

  cardClasses = signal('');
  contentClasses = signal('');

  ngOnInit() {
    this.updateClasses();
  }

  ngOnChanges() {
    this.updateClasses();
  }

  private updateClasses() {
    const baseClasses = 'bg-white overflow-hidden';
    const shadowClass = this.shadow ? 'shadow-lg' : '';
    const borderClass = this.border ? 'border border-gray-200' : '';
    const roundedClass = this.rounded ? 'rounded-lg' : '';

    const cardClasses = [
      baseClasses,
      shadowClass,
      borderClass,
      roundedClass,
      this.customClass
    ].filter(Boolean).join(' ');

    const contentClasses = this.padding ? 'p-6' : '';

    this.cardClasses.set(cardClasses);
    this.contentClasses.set(contentClasses);
  }
}