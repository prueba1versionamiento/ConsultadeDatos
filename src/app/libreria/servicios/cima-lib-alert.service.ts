import { Injectable } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { Observable } from 'rxjs';
import { Subject } from 'rxjs';
import { Message } from '../Message';

@Injectable({
    providedIn: 'root',
})
export class AlertService {
    /**
     * Subject mensajes pantalla principal
     */
    private subject = new Subject<Message[]>();

    /**
     * Subject mensajes tabs
     */
    private subjectTabs = {};

    /**
     * Subject mensajes dialogo
     */
    private subjectDialog = new Subject<Message[]>();

    /**
     * Para Mostrar mensajes en la pantalla principal
     * Formato del mensaje: {mostrar:true, msg:""}
     */
    private muestraAlerta = new Subject<any>();

    /**
     * Para Mostrar mensajes en los tabs
     */
    public muestraAlertaTabs = {};

    /**
     * Para Mostrar mensajes en los dialogos
     */
    public muestraAlertaDialog = new Subject<any>();

    private keepAfterNavigationChange = false;

    constructor(private router: Router) {
        // clear alert message on route change
        this.router.events.subscribe(event => {
            if (event instanceof NavigationStart) {
                if (this.keepAfterNavigationChange) {
                    // only keep for a single location change
                    this.keepAfterNavigationChange = false;
                } else {
                    // clear alert
                    this.subject.next([]);
                    const lsubject = this.obtenerListaFromObjeto(this.subjectTabs);
                    lsubject.forEach(item => {
                        item.next();
                    });
                    this.subjectDialog.next([]);

                    this.muestraAlerta.next({ mostrar: false, msg: '' });
                    this.muestraAlertaDialog.next({ mostrar: false, msg: '' });
                }
            }
        });
    }

    // PANTALLA PRINCIPAL
    mostrarMensaje(messages: Message[], pKeepAfterNavigationChange = false) {
        if (messages.length <= 0 || messages[0].severity === undefined) {
            // return;
            // Este return no va, para que limpie el mensaje previo, ejemplo en una consulta da error y la proxima consulta ya no tiene error
            // tiene encerar el mensaje.
        }

        this.keepAfterNavigationChange = pKeepAfterNavigationChange;
        this.subject.next(messages);
    }

    obtenerMensaje(): Observable<any> {
        return this.subject.asObservable();
    }

    // TABS
    mostrarMensajeTabs(tabid, messages: Message[], pKeepAfterNavigationChange = false) {
        if (messages.length <= 0 || messages[0].severity === undefined) {
            // return;
            // Este return no va, para que limpie el mensaje previo, ejemplo en una consulta da error y la proxima consulta ya no tiene error
            // tiene encerar el mensaje.
        }

        this.keepAfterNavigationChange = pKeepAfterNavigationChange;
        const item = this.subjectTabs[tabid];
        if (item !== null && item !== undefined) {
            this.subjectTabs[tabid].next(messages);
        }
    }

    obtenerMensajeTabs(tabid): Observable<any> {
        if (this.subjectTabs[tabid] == null) {
            this.subjectTabs[tabid] = new Subject<Message[]>();
            this.muestraAlertaTabs[tabid] = new Subject<any>();
        }
        return this.subjectTabs[tabid].asObservable();
    }



    // DIALOGOS
    mostrarMensajeDialog(messages: Message[], pKeepAfterNavigationChange = false) {
        if (messages.length <= 0 || messages[0].severity === undefined) {
            // return;
            // Este return no va, para que limpie el mensaje previo, ejemplo en una consulta da error y la proxima consulta ya no tiene error
            // tiene encerar el mensaje.
        }
        this.keepAfterNavigationChange = pKeepAfterNavigationChange;
        this.subjectDialog.next(messages);
    }

    obtenerMensajeDialog(): Observable<any> {
        return this.subjectDialog.asObservable();
    }

    // PANTALLA PRINCIPAL
    mostrarAlerta(mensaje, mostrarmsg = false, mostrarlogout = false, caducidad = false) {
        this.muestraAlerta.next({ mostrarmsg: mostrarmsg, mostrarlogout: mostrarlogout, mostrarAlertaCaducidad: caducidad, msg: mensaje });
    }

    obtenerMuestraAlerta(): Observable<any> {
        return this.muestraAlerta.asObservable();
    }

    // TABS
    mostrarAlertaTabs(tabid, mensaje, mostrarmsg = false, mostrarlogout = false, caducidad = false) {
        this.muestraAlertaTabs[tabid].next({ mostrarmsg: mostrarmsg, mostrarlogout: mostrarlogout, mostrarAlertaCaducidad: caducidad, msg: mensaje });
    }

    obtenerMuestraAlertaTabs(tabid): Observable<any> {
        const item = this.muestraAlertaTabs[tabid];
        if (item !== null && item !== undefined) {
            return item.asObservable();
        }
        return null;
    }

    // DIALOGOS
    mostrarAlertaDialog(mensaje, mostrarmsg = false, mostrarlogout = false, caducidad = false) {
        this.muestraAlertaDialog.next({ mostrarmsg: mostrarmsg, mostrarlogout: mostrarlogout, mostrarAlertaCaducidad: caducidad, msg: mensaje });
    }

    obtenerMuestraAlertaDialog(): Observable<any> {
        return this.muestraAlertaDialog.asObservable();
    }

    obtenerListaFromObjeto(obj) {
        return Object.keys(obj).map(key => {
            return obj[key];
        });
    }
}
