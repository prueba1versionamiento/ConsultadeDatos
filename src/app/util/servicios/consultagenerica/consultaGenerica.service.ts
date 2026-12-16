import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { NgxSpinnerService } from "ngx-spinner";
import { Observable, Subject, Subscription, catchError, from, interval, map, switchMap, throwError } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ConsultaGenericaService {

    constructor(private appService: AppService, private spinner: NgxSpinnerService, private http: HttpClient) { }

    consultaOffile(componente: any, params: { baseurl?: string }) {
        if (componente.estaVacio(params)) {
            params = {};
        }

        if (!componente.validaFiltrosConsulta()) {
            return;
        }
        componente.rqOffline.pagina = 0;
        this.ejecutarConsultaOffile(componente, { tipo: 'C', baseurl: params?.baseurl });
    }

    consultaOfflineAnterior(componente: any, params: { baseurl?: string }): void {
        this.ejecutarConsultaOffile(componente, { tipo: 'A', baseurl: params?.baseurl });
    }

    consultaOfflineSiguiente(componente: any, params: { baseurl?: string }): void {
        this.ejecutarConsultaOffile(componente, { tipo: 'S', baseurl: params?.baseurl });
    }

    private ejecutarConsultaOffile(componente: any, params: { tipo: string; baseurl?: string }) {
        componente.limpiarMensajes();
        const rq = this.crearRqConsultaOffline(componente, params.tipo);
        let url = '';
        if (!componente.estaVacio(params.baseurl)) {
            url = params.baseurl + '/consultar';
        }

        this.ejecutarConsultaGenericaPost(url, rq, true)
            .subscribe({
                next: (resp) => {
                    componente.enproceso = false;
                    if (componente.postQuery) {
                        try {
                            componente.postQuery(resp);
                        } catch (e) { console.log(e); }
                    }

                    let pTabId = componente.tabid;
                    this.appService.dtoServicios.llenarMensaje(pTabId, resp, { muestraexito: false, limpiamsg: componente.limpiamsgprevios });
                    componente.respuestacore = resp;
                    componente.consulto = true;
                },
                error: (error) => {
                    let errorMessage: string = typeof error === 'object' && error !== null && 'message' in error ? error.message : String(error);

                    if (errorMessage.includes('Unknown Error')) {
                        componente.mostrarMensajeError('ERROR DE CONEXIÓN AL SERVIDOR OFFLINE.');
                    } else {
                        this.appService.dtoServicios.manejoError(componente.tabid, error);
                    }

                    componente.enproceso = false;
                    componente.consulto = false;
                }
            });
    }

    private crearRqConsultaOffline(componente: any, tipo: string) {
        let props = { ...componente.rqOffline };

        if (tipo === 'S') {
            props.pagina += 1;
        }

        if (tipo === 'A') {
            props.pagina -= 1;
            if (props.pagina < 0) {
                props.pagina = 0;
            }
        }

        componente.rqOffline.pagina = props.pagina;
        return props;
    }

    ejecutarConsultaGenericaGet(url: string, rqConsulta: any, loading: boolean = false): Observable<any> {
        let headers = new HttpHeaders().set('Content-Type', 'application/json');
        if (loading) this.spinner.show();

        let httpParams = new HttpParams();
        if (rqConsulta) {
            Object.keys(rqConsulta).forEach(key => {
                httpParams = httpParams.append(key, rqConsulta[key]);
            });
        }

        return this.http.get(url, { observe: 'response', headers, params: httpParams, responseType: 'text' })
            .pipe(
                map(resp => {
                    this.spinner.hide();
                    const r = JSON.parse(resp.body, this.dateParser);
                    const ccanal = this.appService.dtoServicios.config.ccanal;
                    const newToken = resp.headers.get(`${ccanal}-x-auth-token`);
                    if (newToken) localStorage.setItem('jwt', newToken);
                    return r;
                }),
                catchError(error => {
                    this.spinner.hide();
                    return throwError(() => error.message);
                })
            );
    }

    ejecutarConsultaGenericaPost(url: string, rqMantenimiento: any, loading: boolean = false, header?: any): Observable<any> {
        let headers = new HttpHeaders().set('Content-Type', 'application/json');
        if (loading) this.spinner.show();

        if (header) {
            Object.keys(header).forEach(key => {
                headers = headers.set(key, header[key]);
            });
        }

        return this.http.post(url, rqMantenimiento, { observe: 'response', headers, responseType: 'text' })
            .pipe(
                map(resp => {
                    this.spinner.hide();
                    const r = JSON.parse(resp.body, this.dateParser);
                    const ccanal = this.appService.dtoServicios.config.ccanal;
                    const newToken = resp.headers.get(`${ccanal}-x-auth-token`);
                    if (newToken) localStorage.setItem('jwt', newToken);
                    return r;
                }),
                catchError(error => {
                    this.spinner.hide();
                    return throwError(() => error.message);
                })
            );
    }

    private dateParser(key: string, value: any): any {
        const reISOFull = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d*)?(?:Z|[+-]\d{2}:\d{2})?$/;
        return (typeof value === 'string' && value.includes(':00:00') && reISOFull.test(value)) ? new Date(value) : value;
    }

    inicializaFechasDesdeHasta(componente: any, foffline: number) {
        const nMeses = 1;
        componente.fechaMaxima = componente.integerToDate(foffline);
        // Crear una copia de la fechaMaxima
        const d = new Date(componente.fechaMaxima);
        d.setMonth(d.getMonth() - nMeses);
        componente.mcampos.finicio = d;

        // Crear otra copia de la fechaMaxima
        const m = new Date(componente.fechaMaxima);
        //m.setDate(m.getDate() - 1);
        componente.mcampos.ffin = m;

        componente.defaultDate = new Date(componente.fechaMaxima);
        componente.defaultDate.setMonth(componente.defaultDate.getMonth() - nMeses);
    }

    inicializaFechasDesde(componente: any, foffline: number) {
        componente.fechaOffline = componente.integerToDate(foffline);
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        componente.mcampos.camposfecha.finicio = d;
    }

    ejecutaConsulta(componente: any, url: string, params: any, loading: boolean) {
        if (typeof componente.postQueryGenerico !== 'function') {
            componente.mostrarMensajeError('El componente no tiene definido el método postQueryGenerico');
        }

        this.ejecutarConsultaGenericaGet(url, params, loading).subscribe({
            next: (resp: any) => {
                if (resp.cod != 'OK') {
                    return;
                }

                componente.postQueryGenerico(resp);
            },
            error: (error: any) => {
                this.appService.dtoServicios.manejoError(componente.tabid, error);
            }
        });
    }

}
