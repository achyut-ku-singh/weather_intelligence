import React, { useEffect, useState } from 'react';
import { LocationInfo } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { X, Loader2, Navigation, CloudLightning } from 'lucide-react';
import { fetchNearbyCities, fetchWeather } from '../utils/weatherApi';

// Fix leaflet icon paths
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Component to recenter map when location changes
function MapUpdater({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], 7, { animate: true, duration: 1.5 });
  }, [lat, lon, map]);
  return null;
}

interface Props {
  centerLocation: { latitude: number; longitude: number; name: string };
  onClose: () => void;
  onCitySelect: (location: LocationInfo) => void;
}

export function MapPanel({ centerLocation, onClose, onCitySelect }: Props) {
  const [nearbyCities, setNearbyCities] = useState<LocationInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      try {
        const cities = await fetchNearbyCities(centerLocation.latitude, centerLocation.longitude);
        setNearbyCities(cities);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCities();
  }, [centerLocation]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-[#1e293b]/95 border border-white/20 rounded-3xl overflow-hidden w-full max-w-4xl h-[80vh] shadow-2xl flex flex-col sm:flex-row relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sidebar */}
        <div className="w-full sm:w-1/3 h-1/3 sm:h-full bg-white/5 border-b sm:border-b-0 sm:border-r border-white/10 flex flex-col relative z-10">
          <div className="p-6 border-b border-white/10 flex justify-between items-center">
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400" />
              Nearby Cities
            </h3>
            <button 
              onClick={onClose}
              className="sm:hidden text-white/60 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto hide-scrollbar p-4 flex flex-col gap-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-white/50">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p>Finding nearby places...</p>
              </div>
            ) : nearbyCities.length > 0 ? (
              nearbyCities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => onCitySelect(city)}
                  className="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="text-white font-bold text-lg">{city.name}</span>
                    {city.country && <span className="text-xs text-white/50">{city.country}</span>}
                  </div>
                  <CloudLightning className="w-5 h-5 text-white/30 group-hover:text-blue-400 transition-colors" />
                </button>
              ))
            ) : (
              <div className="text-center text-white/50 mt-10">
                <p>No major cities found nearby.</p>
              </div>
            )}
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 h-2/3 sm:h-full relative bg-gray-900">
          <button 
            onClick={onClose}
            className="hidden sm:block absolute top-6 right-6 z-[1000] text-white/80 hover:text-white bg-black/40 hover:bg-black/60 p-3 rounded-full backdrop-blur-md transition-colors border border-white/20 shadow-xl"
          >
            <X size={24} />
          </button>
          <MapContainer 
            center={[centerLocation.latitude, centerLocation.longitude]} 
            zoom={7} 
            className="w-full h-full z-0"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            <MapUpdater lat={centerLocation.latitude} lon={centerLocation.longitude} />
            
            {/* Current Location */}
            <Marker position={[centerLocation.latitude, centerLocation.longitude]}>
              <Popup className="custom-popup">
                <div className="text-center font-bold">{centerLocation.name} (Current)</div>
              </Popup>
            </Marker>

            {/* Nearby Cities */}
            {nearbyCities.map(city => (
              <Marker 
                key={city.id} 
                position={[city.latitude, city.longitude]}
                eventHandlers={{
                  click: () => onCitySelect(city)
                }}
              >
                <Popup className="custom-popup">
                  <div className="text-center">
                    <strong className="block mb-1">{city.name}</strong>
                    <button 
                      onClick={() => onCitySelect(city)}
                      className="px-3 py-1 bg-blue-500 text-white rounded-md text-xs font-semibold hover:bg-blue-600 transition-colors mt-2 w-full"
                    >
                      Check Weather
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
