import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import { ConnectionsApiService } from './connections-api.service';

const apiUrl = `${environment.apiBaseUrl}/api/v1/connections`;

describe('ConnectionsApiService', () => {
  let httpMock: HttpTestingController;
  let service: ConnectionsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ConnectionsApiService);
    httpMock.expectOne(apiUrl).flush([]);
  });

  afterEach(() => httpMock.verify());

  it('downloads connections as a CSV blob', () => {
    let received: Blob | undefined;

    service.exportCsv().subscribe((blob) => (received = blob));

    const request = httpMock.expectOne(`${apiUrl}/export`);
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['First Name,Last Name'], { type: 'text/csv' }));

    expect(received).toBeInstanceOf(Blob);
  });

  it('uploads the selected CSV file', () => {
    const file = new File(['First Name,Last Name\r\nAda,Lovelace'], 'connections.csv', {
      type: 'text/csv',
    });
    let imported = 0;

    service.importCsv(file).subscribe((result) => (imported = result.imported));

    const request = httpMock.expectOne(`${apiUrl}/import`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);
    expect((request.request.body as FormData).get('file')).toBe(file);
    request.flush({ imported: 1, skipped: 0, errors: [] });

    expect(imported).toBe(1);
  });
});
