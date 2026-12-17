/** Leaflet 지도를 감싼 클래스. 지도 라이브러리를 아는 곳은 이 파일뿐이다. */

import * as L from '../../../vendor/leaflet/leaflet.js';
import { localized, t } from '../../i18n/index.js';
import { h } from '../../ui/dom.js';

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
const RIDING_ZOOM = 17;

function numberMarker(label, modifier = '') {
  return L.divIcon({
    className: `map-marker ${modifier}`,
    html: h('span', {}, label),
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export class JourneyMap {
  constructor(element) {
    this.map = L.map(element, { zoomControl: false, attributionControl: true });
    this.map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright' }).addTo(this.map);
    L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTRIBUTION }).addTo(this.map);
    this.routeLayer = L.layerGroup().addTo(this.map);
    this.markerLayer = L.layerGroup().addTo(this.map);
    this.riderMarker = null;
    this.accuracyCircle = null;
    this.isFollowing = false;
    // 사용자가 지도를 직접 움직이면 따라가기를 멈춘다.
    this.map.on('dragstart', () => {
      this.isFollowing = false;
      this.onFollowChange?.(false);
    });
    // 주행 화면으로 바뀌며 크기가 달라져도 지도가 잘리지 않게 한다.
    this.resizeObserver = new ResizeObserver(() => this.map.invalidateSize());
    this.resizeObserver.observe(element);
  }

  drawStops(start, places, startsAtFirstPlace) {
    this.markerLayer.clearLayers();
    if (!startsAtFirstPlace) {
      L.marker([start.lat, start.lng], { icon: numberMarker(t('order.start'), 'map-marker--start'), alt: t('order.start') }).addTo(this.markerLayer);
    }
    places.forEach((place, index) => {
      const name = localized(place.name);
      L.marker([place.lat, place.lng], { icon: numberMarker(String(index + 1)), alt: `${index + 1}. ${name}`, zIndexOffset: 100 })
        .bindPopup(h('div', { class: 'map-popup' }, h('strong', {}, name), h('p', {}, localized(place.description))))
        .addTo(this.markerLayer);
    });
  }

  drawRoute(route) {
    this.routeLayer.clearLayers();
    const latLngs = route.points.map(({ lat, lng }) => [lat, lng]);
    const dashArray = route.isEstimate ? '2 12' : null;
    L.polyline(latLngs, { className: 'route-casing', weight: 10 }).addTo(this.routeLayer);
    L.polyline(latLngs, { className: 'route-line', weight: 5, dashArray }).addTo(this.routeLayer);
    this.routeBounds = L.latLngBounds(latLngs);
  }

  showWholeRoute() {
    this.map.invalidateSize();
    this.map.fitBounds(this.routeBounds, { padding: [40, 40], maxZoom: 16 });
  }

  moveRider({ lat, lng, accuracy }) {
    if (!this.riderMarker) {
      this.accuracyCircle = L.circle([lat, lng], { radius: accuracy, className: 'rider-accuracy', interactive: false }).addTo(this.map);
      this.riderMarker = L.marker([lat, lng], {
        icon: L.divIcon({ className: 'rider-marker', iconSize: [26, 26], iconAnchor: [13, 13] }),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(this.map);
      this.follow([lat, lng]);
      return;
    }
    this.riderMarker.setLatLng([lat, lng]);
    this.accuracyCircle.setLatLng([lat, lng]).setRadius(accuracy);
    if (this.isFollowing) this.map.panTo([lat, lng], { animate: true, duration: 0.25 });
  }

  follow(latLng = this.riderMarker?.getLatLng()) {
    if (!latLng) return;
    this.isFollowing = true;
    this.onFollowChange?.(true);
    this.map.setView(latLng, RIDING_ZOOM);
  }

  removeRider() {
    this.riderMarker?.remove();
    this.accuracyCircle?.remove();
    this.riderMarker = null;
    this.accuracyCircle = null;
    this.isFollowing = false;
  }

  destroy() {
    this.resizeObserver.disconnect();
    this.map.remove();
  }
}
