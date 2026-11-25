import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { FilterDefinition, FilterSelection } from '../../../core/models/search-filter.model';

@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './search-filter.component.html',
  styleUrl: './search-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchFilterComponent {
  readonly placeholder = input('Search records...');
  readonly filters = input<FilterDefinition[]>([]);

  readonly searchChange = output<string>();
  readonly filterChange = output<FilterSelection>();

  onSearchInput(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }

  onFilterChange(key: string, event: Event): void {
    this.filterChange.emit({
      key,
      value: (event.target as HTMLSelectElement).value,
    });
  }
}
