import { TestBed } from '@angular/core/testing';
import { PlacesService } from './places.service';

const place = {
  slug: 'black-church',
  category: 'religion',
  lat: 45.64,
  lng: 25.58,
  name: { en: 'Black Church', ro: 'Biserica Neagră' },
  description: { en: 'x', ro: 'x' },
  address: 'Piața Sfatului 1',
  openingHours: { en: '', ro: '' },
};

function mockFetch(response: Partial<Response> | Error) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      if (response instanceof Error) throw response;
      return response as Response;
    }),
  );
}

describe('PlacesService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads the places and reaches the ready state', async () => {
    mockFetch({ ok: true, json: async () => ({ places: [place] }) });
    const service = TestBed.inject(PlacesService);
    await service.load();
    expect(service.state()).toBe('ready');
    expect(service.places()).toHaveLength(1);
  });

  it('reports an error for a failed request and can retry', async () => {
    mockFetch(new Error('offline'));
    const service = TestBed.inject(PlacesService);
    await service.load();
    expect(service.state()).toBe('error');

    mockFetch({ ok: true, json: async () => ({ places: [place] }) });
    await service.load();
    expect(service.state()).toBe('ready');
  });

  it('rejects an unexpected response shape', async () => {
    mockFetch({ ok: true, json: async () => ({ places: [{ slug: 'x' }] }) });
    const service = TestBed.inject(PlacesService);
    await service.load();
    expect(service.state()).toBe('error');
  });

  it('treats an HTTP error as an error', async () => {
    mockFetch({ ok: false, status: 500 });
    const service = TestBed.inject(PlacesService);
    await service.load();
    expect(service.state()).toBe('error');
  });
});
