export interface NavigationItem {
  label: string;
  route: string;
  icon: string;
}

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

export interface PlaceholderRouteData {
  title: string;
  description: string;
  icon: string;
}
