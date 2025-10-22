import { Component, Input, Output, EventEmitter, signal, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="space-y-1">
      @if (label) {
        <label [for]="id" class="block text-sm font-medium text-gray-700">
          {{ label }}
          @if (required) {
            <span class="text-red-500">*</span>
          }
        </label>
      }
      
      <div class="relative">
        @if (type === 'textarea') {
          <textarea
            [id]="id"
            [class]="inputClasses()"
            [placeholder]="placeholder"
            [disabled]="disabled"
            [required]="required"
            [rows]="rows"
            [value]="value()"
            (input)="onInput($event)"
            (blur)="onBlur()"
            (focus)="onFocus()"
          ></textarea>
        } @else {
          <input
            [id]="id"
            [type]="type"
            [class]="inputClasses()"
            [placeholder]="placeholder"
            [disabled]="disabled"
            [required]="required"
            [value]="value()"
            (input)="onInput($event)"
            (blur)="onBlur()"
            (focus)="onFocus()"
          />
        }
        
        @if (loading) {
          <div class="absolute inset-y-0 right-0 flex items-center pr-3">
            <div class="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          </div>
        }
      </div>
      
      @if (error && touched()) {
        <p class="text-sm text-red-600">{{ error }}</p>
      }
      
      @if (helpText && !error) {
        <p class="text-sm text-gray-500">{{ helpText }}</p>
      }
    </div>
  `,
  styles: []
})
export class InputComponent implements ControlValueAccessor {
  @Input() id = `input-${Math.random().toString(36).substr(2, 9)}`;
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'textarea' = 'text';
  @Input() label = '';
  @Input() placeholder = '';
  @Input() helpText = '';
  @Input() error = '';
  @Input() required = false;
  @Input() disabled = false;
  @Input() loading = false;
  @Input() rows = 3;
  @Input() customClass = '';

  @Output() valueChange = new EventEmitter<string>();
  @Output() focused = new EventEmitter<void>();
  @Output() blurred = new EventEmitter<void>();

  value = signal('');
  touched = signal(false);
  isFocused = signal(false);

  private onChange = (value: string) => {};
  private onTouched = () => {};

  inputClasses = signal('');

  ngOnInit() {
    this.updateClasses();
  }

  ngOnChanges() {
    this.updateClasses();
  }

  private updateClasses() {
    const baseClasses = 'block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200';
    const errorClasses = this.error && this.touched() ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : '';
    const disabledClasses = this.disabled ? 'bg-gray-50 cursor-not-allowed' : '';

    const classes = [
      baseClasses,
      errorClasses,
      disabledClasses,
      this.customClass
    ].filter(Boolean).join(' ');

    this.inputClasses.set(classes);
  }

  onInput(event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    const value = target.value;
    
    this.value.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onFocus() {
    this.isFocused.set(true);
    this.focused.emit();
  }

  onBlur() {
    this.isFocused.set(false);
    this.touched.set(true);
    this.onTouched();
    this.blurred.emit();
  }

  writeValue(value: string): void {
    this.value.set(value || '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.updateClasses();
  }
}