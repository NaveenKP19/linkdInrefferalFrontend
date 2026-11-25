export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDefinition {
  key: string;
  label: string;
  options: FilterOption[];
}

export interface FilterSelection {
  key: string;
  value: string;
}
