import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, CanLoad, Route, UrlSegment } from '@angular/router';
import { DtoServicios } from './cima-lib-dto.servicios';

/**
 * Clase que se encarga de verificar si el usuario ha realizado login en la aplicacion.
 * si no ha realizado un login carga la pagina de login.
 */
@Injectable({
    providedIn: 'root',
})
export class VerificaAutorizacionLoadService implements CanLoad {

    constructor(private router: Router, public dtoServicios: DtoServicios) { }

    canLoad(route: Route, segments: UrlSegment[]) {
        if (!this.dtoServicios.config.ismovil) {
            if (route.component === undefined || route.component['name'] !== 'InicioComponent') {
                // si no esta logeado, muestra la pagina de recargar
                return true;
            }

            // c contien los datos minimos con los que se ejecuta una transacción en el core.
            if ((!this.dtoServicios.config.isjwt && sessionStorage.getItem('c') !== undefined && sessionStorage.getItem('c') !== null) || localStorage.getItem('jwt') && localStorage.getItem('jwt') !== '') {
                // logged in so return true
                return true;
            } else {
                localStorage.clear();
                this.router.navigate(['/loginV2'], { skipLocationChange: this.dtoServicios.skipLocationChange });
                return false;
            }
        } else {
            return this.validaAutenticacion();
        }
    }

    async validaAutenticacion() {
        const suscrito = this.dtoServicios.storage.get('suscrito');
        const otp_subs_valido = this.dtoServicios.storage.get('otp_subs_valido');
        const login = this.dtoServicios.storage.get('login');

        const [valSuscrito, valOtp_subs_valido, valLogin] = await Promise.all([suscrito, otp_subs_valido, login]);

        if (this.estaVacio(valSuscrito) || valSuscrito === false) {
            this.router.navigate(['/login'], { skipLocationChange: this.dtoServicios.skipLocationChange });
            return false;
        } else {
            if (this.estaVacio(valOtp_subs_valido) || valOtp_subs_valido === false) {
                this.router.navigate(['/suscripcion'], { skipLocationChange: this.dtoServicios.skipLocationChange });
                return false;
            } else {
                if (this.estaVacio(valLogin) || valLogin === false) {
                    this.router.navigate(['/pinlogin'], { skipLocationChange: this.dtoServicios.skipLocationChange });
                    return false;
                } else {
                    return true;
                }
            }
        }
    }

    public estaVacio(obj: any): boolean {
        if (obj === undefined || obj === null || obj === '' || (typeof obj === 'object' && !(obj instanceof Date) && Object.keys(obj).length === 0) || obj.length <= 0) {
            return true;
        }
        return false;
    }
}
