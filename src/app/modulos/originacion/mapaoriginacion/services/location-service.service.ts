import { Injectable } from "@angular/core";
import { GeolocationCoordinates } from "../../interfaces/geo-position.interface";

@Injectable({
    providedIn: 'root'
})
export class GeoLocationService {

    private readonly urlGeolocalizadorReverse = 'https://nominatim.openstreetmap.org/reverse?';

    public getPosition(): Promise<GeolocationCoordinates> {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resp => {
                resolve(resp.coords);
            },
            err => {
                reject(err);
            });
        });
    }
}
