import { ActivatedRouteSnapshot, CanActivate, CanLoad, Route, Router, RouterStateSnapshot, UrlSegment } from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Injectable({
    providedIn: 'root'
})
export class AuthConfig implements CanLoad, CanActivate {

    constructor(private router: Router, private appService: AppService) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
        let isvalid: boolean = false;
        if (localStorage.getItem('pss') === '1') {
            isvalid = true;
        }
        return isvalid;
    }
    canLoad(route: Route, segments: UrlSegment[]): Observable<boolean> | Promise<boolean> | boolean {
        let isvalid: boolean = false;
        if (localStorage.getItem('pss') === '1') {
            isvalid = true;
        } else {
            window.location.replace('/#/');
        }

        return isvalid;
    }
}