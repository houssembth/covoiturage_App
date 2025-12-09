import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100">
      @for (toast of toastService.toasts(); track toast.id) {
        <div 
          class="toast show align-items-center border-0 mb-2 shadow-sm" 
          [ngClass]="{
            'text-bg-success': toast.type === 'success',
            'text-bg-danger': toast.type === 'error',
            'text-bg-info': toast.type === 'info',
            'text-bg-warning': toast.type === 'warning'
          }"
          role="alert" 
          aria-live="assertive" 
          aria-atomic="true"
          [@toastAnimation]>
          <div class="d-flex">
            <div class="toast-body d-flex align-items-center gap-2">
              <i class="fa" [ngClass]="{
                'fa-check-circle': toast.type === 'success',
                'fa-exclamation-circle': toast.type === 'error',
                'fa-info-circle': toast.type === 'info',
                'fa-exclamation-triangle': toast.type === 'warning'
              }"></i>
              {{ toast.message }}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close" (click)="toastService.remove(toast.id)"></button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
    }
  `],
  animations: [
    trigger('toastAnimation', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ])
  ]
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
