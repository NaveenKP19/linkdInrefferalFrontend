import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  templateUrl: './user-avatar.component.html',
  styleUrl: './user-avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  readonly name = input('Guest User');
  readonly imageUrl = input<string | undefined>(undefined);
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  private readonly failedImageUrl = signal<string | null>(null);

  readonly showImage = computed(
    () => Boolean(this.imageUrl()) && this.failedImageUrl() !== this.imageUrl(),
  );

  readonly initials = computed(() =>
    this.name()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase(),
  );

  onImageError(): void {
    this.failedImageUrl.set(this.imageUrl() ?? null);
  }
}
