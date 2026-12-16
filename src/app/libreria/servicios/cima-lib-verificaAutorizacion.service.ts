import { AppService } from './cima-lib-app.service';
import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { DtoServicios } from './cima-lib-dto.servicios';
import { environment } from 'src/environments/environment';

/**
 * Clase que se encarga de verificar si el usuario ha realizado login en la aplicacion.
 * si no ha realizado un login carga la pagina de login.
 */
@Injectable({
  providedIn: 'root',
})
export class VerificaAutorizacionService implements CanActivate {

  constructor(private router: Router, public appService: AppService) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    if (!this.appService.dtoServicios.config.ismovil) {
      // if (route.component === undefined || route.component['name'] !== 'InicioComponent') {
      //     // si no esta logeado, muestra la pagina de recargar
      //     return true;
      // }

      // Valida login
      let c = sessionStorage.getItem('c');
      let jwt = localStorage.getItem('jwt');
      if ((!this.appService.dtoServicios.config.isjwt && !this.estaVacio(c)) || !this.estaVacio(jwt)) {
        // logged in -> no hacer nada
      } else {
        this.appService.dtoServicios.encerarCredencialesLogin();
        //Aqui se procede a hacer el cambio para rediriguir el componente nuevo para el keycloak
        if (this.appService.dtoServicios.config.useKeycloak) {
          this.router.navigate(['/loginV3'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
        } else {
          if (environment.habilitaLoginAnterior) {
            this.router.navigate(['/login'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
          } else {
            this.router.navigate(['/loginV2'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
          }
        }

        return false;
      }

      let permitir = false;

      // Valida rol
      let validaRol = route.data.validaRol as boolean;
      if (this.estaVacio(validaRol)) {
        validaRol = true;
      }
      if (!validaRol) {
        permitir = true;
      } else {
        // Validacion de rol
        let path = route.routeConfig?.path;
        if (this.appService.isMultiTab) {
          let toReplace = '-' + route.routeConfig?.outlet;
          path = path?.replace(toReplace, '');
        }

        const menuItem = this.appService.obtenerDefinicionMenuItem(path);
        if (menuItem !== null) {
          permitir = true;
        } else {
          const msgs: any[] = [];
          const mensaje = { severity: 'error', summary: 'VALIDACIÓN ROL: PAGINA NO TIENE PERMISOS Ó NO PARAMETRIZADA' };
          msgs.push(mensaje);
          let tabSeleccionado = this.appService.tabSeleccionado;
          if (!this.appService.isMultiTab) {
            tabSeleccionado = null;
          }
          this.appService.dtoServicios.mostrarMensaje(tabSeleccionado, false, msgs, false, false);
          this.router.navigate(['/notfound'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
          permitir = false;
        }
        // Fin validacion de rol
      }

      // Valdiacion cambio de password
      const cambiopassword = localStorage.getItem('pss') === '1';
      if (!this.estaVacio(cambiopassword) && cambiopassword) {
        permitir = false;
        this.router.navigate(['/change-password'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
      } else {
        permitir = true;
      }

      return permitir;
    } else {
      return this.validaAutenticacionMovil();
    }
  }

  async validaAutenticacionMovil() {
    const suscrito = this.appService.dtoServicios.storage.get('suscrito');
    const otp_subs_valido = this.appService.dtoServicios.storage.get('otp_subs_valido');
    const login = this.appService.dtoServicios.storage.get('login');

    const [valSuscrito, valOtp_subs_valido, valLogin] = await Promise.all([suscrito, otp_subs_valido, login]);

    if (this.estaVacio(valSuscrito) || valSuscrito === false) {
      this.router.navigate(['/login'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
      return false;
    } else {
      if (this.estaVacio(valOtp_subs_valido) || valOtp_subs_valido === false) {
        this.router.navigate(['/suscripcion'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
        return false;
      } else {
        if (this.estaVacio(valLogin) || valLogin === false) {
          this.router.navigate(['/pinlogin'], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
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
