import { ActivatedRouteSnapshot, CanActivate, CanLoad, Route, Router, RouterStateSnapshot, UrlSegment } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class LoginConfig implements CanLoad, CanActivate {

    constructor(private router: Router, private appService: AppService) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
        let isvalid: boolean = false;
        if (environment.habilitaLoginAnterior) {
            isvalid = true;
        }
        return isvalid;
    }
    canLoad(route: Route, segments: UrlSegment[]): Observable<boolean> | Promise<boolean> | boolean {
        let isvalid: boolean = false;
        if (environment.habilitaLoginAnterior) {
            isvalid = true;
        } else {
            window.location.replace('/#/');
        }

        return isvalid;
    }
}