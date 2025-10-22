import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'safeUrl',
  standalone: true
})
export class SafeUrlPipe implements PipeTransform {
  transform(url: string, fallback: string = '/assets/placeholder-cat.svg'): string {
    if (!url || url.trim() === '') {
      return fallback;
    }
    
    return url;
  }
}