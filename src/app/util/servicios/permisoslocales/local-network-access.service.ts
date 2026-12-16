import { Injectable } from '@angular/core';

export type LocalNetworkAccessStatus =
    | 'granted'
    | 'prompt'
    | 'denied'
    | 'insecure-context'
    | 'unsupported';

@Injectable({
    providedIn: 'root'
})
export class LocalNetworkAccessService {

    async verificarAccesoLocal(): Promise<LocalNetworkAccessStatus> {

        /*
         * Localhost siempre debe funcionar normalmente.
         */
        if (this.esLocalhost()) {
            console.log('Localhost detectado, se permite el acceso local.');
            return 'granted';
        }

        /*
         * Las nuevas políticas requieren Secure Context.
         */
        if (!window.isSecureContext) {
            console.log('Contexto inseguro detectado, se deniega el acceso local.');
            return 'insecure-context';
        }

        /*
         * Navegadores antiguos que todavía no implementan
         * Local Network Access.
         *
         * En estos casos dejamos que el WebSocket intente
         * conectarse como funcionaba anteriormente.
         */
        if (!navigator.permissions?.query) {
            console.log('Navegador antiguo detectado, se permite el acceso local.');
            return 'unsupported';
        }

        try {

            const permiso = await navigator.permissions.query({
                name: 'loopback-network' as PermissionName
            });

            return permiso.state;

        } catch (error) {

            /*
             * El navegador no soporta esta permission específica.
             * Dejamos continuar con el comportamiento tradicional.
             */
            return 'unsupported';
        }
    }

    private esLocalhost(): boolean {

        const hostname = window.location.hostname;

        return hostname === 'localhost'
            || hostname === '127.0.0.1'
            || hostname === '::1';
    }
}