import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DtoServicios } from '@cima/libreria/servicios/cima-lib-dto.servicios';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
    constructor(public dtoServicios: DtoServicios) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // request = request.clone({
        //     withCredentials: true
        // });
        // add authorization header with jwt token if available
        const jwt = (localStorage.getItem('jwt') === undefined || localStorage.getItem('jwt') === 'undefined') ? null : localStorage.getItem('jwt');
        const enc = this.dtoServicios.config.encriptar ? '1' : '0';
        let tokenName = this.dtoServicios.config.ccanal + '-x-auth-token';

        if (jwt) {
            request = request.clone({
                headers: request.headers.set(tokenName, jwt)
            });
        } else {
            request = request.clone({
                setHeaders: {
                    Authorization: `z${enc}`
                }
            });
        }

        return next.handle(request);
    }
}
