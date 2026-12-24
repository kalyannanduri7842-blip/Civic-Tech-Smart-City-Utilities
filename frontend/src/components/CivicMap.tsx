import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair, Loader2, LocateFixed, MapPin, Navigation, Search } from 'lucide-react';
import { publicApi } from '../services/api';
import type { GeocodeResultDto, PublicIssueSummaryDto } from '../types/civic';
import { PriorityBadge, StatusBadge } from './CivicBrandAndBadges';

function statusColor(status: string): string {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return '#10B981';
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return '#2563EB';
    case 'REOPENED':
    case 'REJECTED':
      return '#E11D48';
    default:
      return '#F59E0B';
  }
}

function categoryGlyph(iconKey: string): string {
  switch (iconKey) {
    case 'road':
      return 'P';
    case 'lightbulb':
      return 'L';
    case 'droplets':
      return 'W';
    case 'trash':
      return 'G';
    case 'waves':
      return 'D';
    case 'traffic':
      return 'T';
    case 'building':
      return 'I';
    default:
      return '!';
  }
}

export function createCivicMarkerIcon(status: string, iconKey: string): L.DivIcon {
  const fill = statusColor(status);
  const glyph = categoryGlyph(iconKey);
  return L.divIcon({
    className: 'civic-pin-wrapper',
    html: `<div style="position:relative;width:34px;height:42px;display:flex;align-items:center;justify-content:center;">
      <svg viewBox="0 0 34 42" width="34" height="42" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 1C8.7 1 2 7.7 2 16c0 10.6 15 24.5 15 24.5S32 26.6 32 16C32 7.7 25.3 1 17 1z" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="17" cy="15.5" r="8.5" fill="#ffffff"/>
        <text x="17" y="19" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="${fill}">${glyph}</text>
      </svg>
    </div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
  });
}

const PIN_PICKER_ICON = L.divIcon({
  className: 'civic-pin-wrapper',
  html: `<div style="width:38px;height:46px;display:flex;align-items:center;justify-content:center;">
    <svg viewBox="0 0 38 46" width="38" height="46" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 1C9.6 1 2 8.6 2 18c0 12 17 26.5 17 26.5S36 30 36 18C36 8.6 28.4 1 19 1z" fill="#0f766e" stroke="#ffffff" stroke-width="3"/>
      <circle cx="19" cy="17.5" r="7" fill="#fbbf24"/>
    </svg>
  </div>`,
  iconSize: [38, 46],
  iconAnchor: [19, 46],
});

const FlyToView: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom ?? map.getZoom(), { duration: 0.7 });
  }, [center[0], center[1], zoom, map]);
  return null;
};

interface DraggablePinProps {
  position: [number, number];
  onPick: (lat: number, lon: number) => void;
}

const DraggablePinHandler: React.FC<DraggablePinProps> = ({ position, onPick }) => {
  const markerRef = useRef<L.Marker>(null);
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const m = markerRef.current;
        if (m) {
          const p = m.getLatLng();
          onPick(Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6)));
        }
      },
    }),
    [onPick]
  );

  return <Marker draggable position={position} icon={PIN_PICKER_ICON} ref={markerRef} eventHandlers={eventHandlers} />;
};

export interface MapPinPickerValue {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  neighborhood: string;
}

export const MapPinPicker: React.FC<{
  value: MapPinPickerValue;
  onChange: (next: MapPinPickerValue) => void;
  confirmed: boolean;
  onConfirmChange: (c: boolean) => void;
}> = ({ value, onChange, confirmed, onConfirmChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodeResultDto[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [zoom, setZoom] = useState(14);

  const handlePinPick = async (lat: number, lon: number) => {
    setGeoError('');
    onConfirmChange(false);
    onChange({ ...value, latitude: lat, longitude: lon });
    try {
      const rev = await publicApi.geocodeReverse(lat, lon);
      onChange({
        latitude: lat,
        longitude: lon,
        address: rev.displayName || value.address,
        city: rev.city || value.city,
        neighborhood: rev.neighborhood || value.neighborhood,
      });
    } catch {
      // Retain manual address fallback if reverse geocoding fails
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setGeoError('');
    try {
      const list = await publicApi.geocodeSearch(searchQuery.trim());
      setSearchResults(list);
      if (list.length === 0) {
        setGeoError('No matching address found via OpenStreetMap. Click on the map or enter the address manually below.');
      }
    } catch {
      setGeoError('Address lookup temporarily unavailable. You can click on the map or enter the address manually.');
    } finally {
      setSearching(false);
    }
  };

  const selectSearchResult = (res: GeocodeResultDto) => {
    setSearchResults([]);
    setZoom(16);
    onConfirmChange(false);
    onChange({
      latitude: Number(res.latitude.toFixed(6)),
      longitude: Number(res.longitude.toFixed(6)),
      address: res.displayName,
      city: res.city || value.city || 'Bengaluru',
      neighborhood: res.neighborhood || value.neighborhood || 'Central Ward',
    });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Browser geolocation is unavailable. Click directly on the map or enter the address manually.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setZoom(16);
        await handlePinPick(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6)));
        setLocating(false);
      },
      () => {
        setLocating(false);
        setGeoError('Location permission denied or unavailable. Click directly on the map to pin the issue.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search street, landmark, or neighborhood..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
        >
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          Find Address
        </button>
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locating}
          className="px-4 py-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100 inline-flex items-center justify-center gap-1.5"
        >
          {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
          Use My Location
        </button>
      </div>

      {searchResults.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-md divide-y divide-slate-100 max-h-48 overflow-y-auto">
          {searchResults.map((r, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectSearchResult(r)}
              className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-teal-50 flex items-start gap-2"
            >
              <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span className="text-slate-800">{r.displayName}</span>
            </button>
          ))}
        </div>
      )}

      {geoError && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">{geoError}</div>
      )}

      <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-72 sm:h-80">
        <MapContainer center={[value.latitude, value.longitude]} zoom={zoom} className="w-full h-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToView center={[value.latitude, value.longitude]} zoom={zoom} />
          <DraggablePinHandler position={[value.latitude, value.longitude]} onPick={handlePinPick} />
        </MapContainer>
        <div className="absolute bottom-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-700 shadow-sm flex items-center gap-1.5">
          <Crosshair className="w-3.5 h-3.5 text-teal-700" />
          Click anywhere on map or drag pin · {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
        <div className="text-xs text-slate-700">
          <span className="font-bold">Pinned Coordinates:</span> {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
        </div>
        <button
          type="button"
          onClick={() => onConfirmChange(true)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
            confirmed
              ? 'bg-emerald-600 text-white'
              : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          {confirmed ? 'Location Confirmed' : 'Confirm Pin Location'}
        </button>
      </div>
    </div>
  );
};

const ClusterMarkersLayer: React.FC<{
  issues: PublicIssueSummaryDto[];
  onSelectIssue?: (id: number) => void;
}> = ({ issues, onSelectIssue }) => {
  const map = useMap();

  useEffect(() => {
    const cluster = (L as any).markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 42,
    });

    issues.forEach((issue) => {
      const marker = L.marker([Number(issue.latitude), Number(issue.longitude)], {
        icon: createCivicMarkerIcon(issue.status, issue.iconKey),
      });

      const container = document.createElement('div');
      container.style.minWidth = '220px';
      container.innerHTML = `
        <div style="font-family:Inter,sans-serif;">
          <div style="font-size:10px;font-weight:700;color:#0f766e;margin-bottom:2px;">${issue.complaintCode} · ${issue.categoryName}</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:4px;">${escapeHtml(issue.title)}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:6px;">${escapeHtml(issue.areaLabel)} · ${issue.status.replace('_', ' ')}</div>
          <div style="font-size:10px;color:#64748b;margin-bottom:8px;">Reported: ${new Date(issue.reportedAt).toLocaleDateString()}</div>
        </div>
      `;
      if (onSelectIssue) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'View Full Details';
        btn.style.cssText =
          'width:100%;padding:6px 10px;border-radius:8px;background:#0f766e;color:#fff;font-size:11px;font-weight:700;border:none;cursor:pointer;';
        btn.onclick = () => onSelectIssue(issue.id);
        container.appendChild(btn);
      }

      marker.bindPopup(container);
      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    return () => {
      map.removeLayer(cluster);
    };
  }, [issues, map, onSelectIssue]);

  return null;
};

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const CityIssuesMap: React.FC<{
  issues: PublicIssueSummaryDto[];
  onSelectIssue?: (id: number) => void;
  heightClass?: string;
  showNearestPanel?: boolean;
}> = ({ issues, onSelectIssue, heightClass = 'h-[430px]', showNearestPanel = false }) => {
  const defaultCenter: [number, number] =
    issues.length > 0 ? [Number(issues[0].latitude), Number(issues[0].longitude)] : [12.9716, 77.5946];
  const [center, setCenter] = useState<[number, number]>(defaultCenter);
  const [zoom, setZoom] = useState(12);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [locQuery, setLocQuery] = useState('');

  useEffect(() => {
    if (issues.length > 0 && !userPos) {
      setCenter([Number(issues[0].latitude), Number(issues[0].longitude)]);
    }
  }, [issues.length]);

  const handleSearchCenter = async () => {
    if (locQuery.trim().length < 2) return;
    try {
      const list = await publicApi.geocodeSearch(locQuery.trim());
      if (list.length > 0) {
        setCenter([list[0].latitude, list[0].longitude]);
        setZoom(14);
      }
    } catch {
      // Ignore search failure
    }
  };

  const findNearest = () => {
    if (!navigator.geolocation) {
      setUserPos(center);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserPos(pt);
        setCenter(pt);
        setZoom(13);
      },
      () => {
        setUserPos(center);
      }
    );
  };

  const nearestList = useMemo(() => {
    const ref = userPos || center;
    return [...issues]
      .map((i) => ({ issue: i, km: haversineKm(ref[0], ref[1], Number(i.latitude), Number(i.longitude)) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 4);
  }, [issues, userPos, center]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locQuery}
              onChange={(e) => setLocQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchCenter()}
              placeholder="Jump map to locality or area..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleSearchCenter}
            className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Locate
          </button>
          {showNearestPanel && (
            <button
              type="button"
              onClick={findNearest}
              className="px-3 py-2 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100 inline-flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" /> Nearest Issues
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> In Progress</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Resolved</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Reopened</span>
        </div>
      </div>

      <div className={`rounded-2xl overflow-hidden border border-slate-200 shadow-sm ${heightClass}`}>
        <MapContainer center={center} zoom={zoom} className="w-full h-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToView center={center} zoom={zoom} />
          <ClusterMarkersLayer issues={issues} onSelectIssue={onSelectIssue} />
          {userPos && (
            <Marker position={userPos}>
              <Popup>Reference location for nearest issue search</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {showNearestPanel && nearestList.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {nearestList.map(({ issue, km }) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => onSelectIssue?.(issue.id)}
              className="text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-teal-400 transition shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold text-teal-700">{km.toFixed(1)} km away</span>
                <PriorityBadge priority={issue.priority} />
              </div>
              <div className="text-xs font-bold text-slate-900 line-clamp-1">{issue.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{issue.areaLabel}</div>
              <div className="mt-2"><StatusBadge status={issue.status} /></div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
