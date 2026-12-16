import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { Observable, Observer } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';


// enum FormatoExportar {Excel= 'xlsx', Pdf= 'pdf'}

@Component({
    selector: 'app-jasper',
    templateUrl: './jasper.component.html',
    standalone: false
})
export class JasperComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    formulario: NgForm;

    @Input()
    componente: BaseComponent;

    @Input()
    metododescargar = 'descargarReporte';

    @Input()
    etiqueta = '';

    @Input()
    clasealineacion = '';

    @Input()
    mostrarpdf = true;

    @Input()
    mostrarexcel = true;

    @Input()
    mostrarreporte = true;

    @Input()
    grid = false;

    // Visor solo aplica pada pdf
    @Input()
    mostrarVisorDialogo = true;

    public bytesPdf: any;

    public blobPdf: any;

    private path: string;

    public parametros: any;

    public nombreArchivo = 'REPORTE';

    public nombreReporteJasper = '';

    public formatoexportar = 'pdf';

    public mostrarDialogoEspecie = false;

    public grabadolicitudFondos = false;

    public licitudfondos = false;

    //Metodo para controlar la habilitacion del boton de subir PDF
    public disabledUploadPDF: boolean = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'JASPERREPORTS', 'JASPERREPORTS', false);
    }

    ngOnInit() {
        this.acumularmensajes = true;
        this.componentehijo = this;
        super.init();

        this.parametros = new Object();
        this.parametros.reportes = [];
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    generaReporteCore(cmod = 0, ctran = 100, msgexito = 'REPORTE GENERADO', usarMdatos: boolean = false): void {
        this.generaReporte(cmod, ctran, msgexito, usarMdatos);
    }

    generaReporte(cmod: number, ctran: number, msgexito: string, usarMdatos: boolean): void {
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = cmod;
        this.rqMantenimiento.ctransaccion = ctran;

        this.agregarparametrosgenerales();
        this.agregarParametrosCore();
        // this.parametros['imagen'] = null;
        // this.parametros['estilo'] = null;

        // Asignar los parámetros según el valor de usarMdatos
        if (usarMdatos) {
            this.rqMantenimiento.mdatos.parametros = this.parametros;
        } else {
            //Campos obligatorios para la generacion del reporte
            this.rqMantenimiento.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            this.rqMantenimiento.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.rqMantenimiento.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.rqMantenimiento.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.rqMantenimiento.parametros = this.parametros;
        }

        if (!this.controlGrabar(true)) {
            // return;
        }
        this.limpiarMensajes();
        const rqMan = this.getRequestMantenimiento();

        const restConfig = usarMdatos ? { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API } : { tabindex: this.tabindex, absoluteurl: environment.ZIMA_REPORTE_API + '/reporte' };

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMan, restConfig)
            .subscribe({
                next: resp => {
                    // this.postCommitEntityBean(resp);
                    this.limpiarMensajes();
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    this.enproceso = false;
                    this.grabo = true;
                    const bytes = resp?.reportebyte;
                    if (resp?.data?.cod === 'OK' || resp?.cod === 'OK') {
                        this.disabledUploadPDF = false;
                        this.mostrarDialogoEspecie = false;
                        if (!this.grabadolicitudFondos) {
                            this.grabadolicitudFondos = true;
                        }
                        const msgs = [];
                        msgs.push({ id: uuidv4(), severity: 'success', summary: msgexito });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                        if (!this.estaVacio(resp.nombreArchivo)) {
                            this.nombreArchivo = resp.nombreArchivo;
                        }
                        // Si el archivo es pdf se muestra en el visor, caso contrario se descarga
                        if (this.formatoexportar === 'pdf') {
                            this.bytesPdf = bytes;
                            // this.blobPdf = this.base64ToArrayBuffer(bytes);
                            if (this.mostrarVisorDialogo) {
                                this.mostrarDialogoGenerico = true;
                            }
                        } else {
                            this.descargarBytes(bytes);
                        }
                    } else {
                        this.disabledUploadPDF = true;
                        return this.mostrarMensajeError("NO HAY DATOS");

                    }
                },
                error: error => {
                    this.appService.dtoServicios.msgs = [];
                    let errorMessage: string;
                    if (typeof error === 'object' && error !== null && 'message' in error) {
                        // Si el error es un objeto con una propiedad 'message', usa esa propiedad
                        errorMessage = (error as { message: string }).message;
                    } else {
                        // Si no es ninguna de las anteriores, convierte error a cadena
                        errorMessage = String(error);
                    }

                    if (errorMessage.includes('Unknown Error')) {
                        this.mostrarMensajeError('SIN CONEXIÓN AL SERVIDOR DE REPORTES.');
                    } else {
                        this.appService.dtoServicios.manejoError(this.tabid, error);
                    }

                    this.enproceso = false;
                    this.grabo = false;
                }
            }
                // finalizacion
            );
    }

    generaReporteCoreEspecie(csucursal, cagencia, ctipoespecie, coperacionespecie): void {
        this.rqMantenimiento.csucursalespecie = csucursal;
        this.rqMantenimiento.cagenciaespecie = cagencia;
        this.rqMantenimiento.ctipoespecie = ctipoespecie;
        this.rqMantenimiento.coperacionespecie = coperacionespecie;
        this.rqMantenimiento.numespecie = null;
        this.mostrarDialogoEspecie = true;
    }

    generaReporteCoreLicitud(cpersona: number, numerolicitud: string, valorefectivo: string, valorcheque: string, tipotransaccion: number,
        origenfondo: string, destinofondo: string, observacionlicitud: string, tipoidentipersonatran?: string,
        identipersonatran?: string, nombrepersonatran?: string, motivotransferencia?: number, motivotransotros?: string): void {
        this.licitudfondos = true;
        if (!this.grabadolicitudFondos) {
            this.rqMantenimiento.licitudfondos = true;
        } else {
            this.rqMantenimiento.licitudfondos = false;
        }
        this.rqMantenimiento.cpersona = cpersona;
        this.rqMantenimiento.coperacion = numerolicitud;
        this.rqMantenimiento.valorcheque = valorcheque;
        this.rqMantenimiento.valorefectivo = valorefectivo;
        this.rqMantenimiento.tipotransaccion = tipotransaccion;
        this.rqMantenimiento.tipoidentipersonatran = tipoidentipersonatran;
        this.rqMantenimiento.identipersonatran = identipersonatran;
        this.rqMantenimiento.nombrepersonatran = nombrepersonatran;
        this.rqMantenimiento.motivotransferencia = motivotransferencia;

        this.rqMantenimiento.motivotransotros = motivotransotros;
        this.rqMantenimiento.origen = origenfondo;
        this.rqMantenimiento.destino = destinofondo;
        this.rqMantenimiento.observacionlicitud = observacionlicitud;

        this.rqMantenimiento.mismoduenio = true;

        this.generaReporteCore(0, 100, 'REPORTE GENERADO', true);
    }

    ejecutaGeneraReporteCoreEspecie(cmod = 0, ctran = 102) {
        const msgs = [];
        this.appService.dtoServicios.mostrarMensaje(this.tabid, true, msgs);

        this.generaReporte(cmod, ctran, 'REPORTE GENERADO', true);
    }

    generaReporteCoreConsulta(rqCons, msgexito = 'REPORTE GENERADO'): void {
        this.rqConsulta = rqCons;
        this.agregarparametrosgenerales();
        this.agregarParametrosCore();
        this.rqConsulta.mdatos.parametros = this.parametros;
        this.rqConsulta.generarreporte = true;

        const rq = this.getRequestConsulta('C');
        this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.rqConsulta.generarreporte = false;
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false }); // solo presenta errores.
                    this.respuestacore = resp;
                    this.enproceso = false;
                    this.consulto = true;
                    const bytes = resp.reportebyte;
                    if (resp.cod === 'OK' && (bytes != undefined || bytes != null)) {
                        const msgs = [];
                        msgs.push({ id: uuidv4(), severity: 'success', summary: msgexito });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                        if (!this.estaVacio(resp.nombreArchivo)) {
                            this.nombreArchivo = resp.nombreArchivo;
                        }
                        // Si el archivo es pdf se muestra en el visor, caso contrario se descarga
                        if (this.formatoexportar === 'pdf') {
                            this.bytesPdf = bytes;
                            // this.blobPdf = this.base64ToArrayBuffer(bytes);
                            if (this.mostrarVisorDialogo) {
                                this.mostrarDialogoGenerico = true;
                            }
                        } else {
                            this.descargarBytes(bytes);
                        }
                    }
                },
                error: error => {
                    this.rqConsulta.generarreporte = false;
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                    this.enproceso = false;
                    this.consulto = false;
                }
            });
    }

    descargarBytes(bytes: any): void {
        const linkElement = document.createElement('a');
        try {
            let contenttype = '';
            if (this.formatoexportar === 'pdf') {
                contenttype = 'application/pdf';
            } else if (this.formatoexportar === 'xlsx') {
                contenttype = 'application/vnd.ms-excel';
            } else {
                contenttype = 'application/octet-stream';
            }

            // if(this.formatoexportar === 'pdf'){
            const currentBlob = this.base64toBlob(bytes, contenttype);
            const url = window.URL.createObjectURL(currentBlob);
            linkElement.setAttribute('href', url);
            // } else {
            //   const archivo = 'data:' + this.formatoexportar + ';base64,' + bytes;
            //   linkElement.setAttribute('href', archivo);
            // }

            linkElement.setAttribute('download', this.nombreArchivo + '.' + this.formatoexportar);

            const clickEvent = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: false
            });
            linkElement.dispatchEvent(clickEvent);
        } catch (ex) {
            console.log(ex);
        }
    }

    descargarBytesO(bytes: any): void {
        const linkElement = document.createElement('a');
        try {
            let contenttype = '';
            if (this.formatoexportar === 'pdf') {
                contenttype = 'application/pdf';
            } else if (this.formatoexportar === 'xlsx') {
                contenttype = 'application/vnd.ms-excel';
            } else {
                contenttype = 'application/octet-stream';
            }
            const archivo = 'data:' + this.formatoexportar + ';base64,' + bytes;

            linkElement.setAttribute('href', archivo);
            linkElement.setAttribute('download', this.nombreArchivo + '.' + this.formatoexportar);

            const clickEvent = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: false
            });
            linkElement.dispatchEvent(clickEvent);
        } catch (ex) {
            console.log(ex);
        }
    }

    base64toBlob(base64Data, contentType) {
        contentType = contentType || '';
        const sliceSize = 1024;
        const byteCharacters = atob(base64Data);
        const bytesLength = byteCharacters.length;
        const slicesCount = Math.ceil(bytesLength / sliceSize);
        const byteArrays = new Array(slicesCount);

        for (let sliceIndex = 0; sliceIndex < slicesCount; ++sliceIndex) {
            const begin = sliceIndex * sliceSize;
            const end = Math.min(begin + sliceSize, bytesLength);

            const bytes = new Array(end - begin);
            for (let offset = begin, i = 0; offset < end; ++i, ++offset) {
                bytes[i] = byteCharacters[offset].charCodeAt(0);
            }
            byteArrays[sliceIndex] = new Uint8Array(bytes);
        }
        return new Blob(byteArrays, { type: contentType });
    }

    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    agregarReporte(nombrereportejasper: string, parametrosreporte: any = null): void {
        if (this.parametros.reportes == null) {
            this.parametros.reportes = [];
        }
        if (parametrosreporte == null) {
            parametrosreporte = {};
        }

        parametrosreporte.nombrereportejasper = nombrereportejasper;

        const itemreporte = {};
        itemreporte[nombrereportejasper] = parametrosreporte;
        this.parametros.reportes.push(itemreporte);
    }

    encerar() {
        this.parametros = {};
    }

    agregarparametrosgenerales(): void {
        // this.parametros['freporte'] = FechaInteger.getFechaString(this.loginBean.getCredencial().getFtrabajo());
        this.parametros.imagen = 'repo:/ficus/' + this.appService.dtoServicios.mradicacion.ccompania + '/imagenes/ficus';
        this.parametros.estilo = 'repo:/ficus/' + this.appService.dtoServicios.mradicacion.ccompania + '/estilos/ficus';
        this.path = this.appService.dtoServicios.mradicacion.ccompania + this.path;
        this.parametros.path = this.path;
        this.parametros.nombreArchivo = this.nombreArchivo;
        this.parametros.formatoexportar = this.formatoexportar;
        this.parametros.tituloreporte = this.appService.dtoServicios.mradicacion.ncompania;
    }

    agregarParametrosCore(): void {
        this.parametros.imagen = 'logo_cliente.png';
        this.parametros.estilo = 'estilos_cliente.jrtx';
        this.parametros.path = null;
        this.parametros.nombrereportejasper = this.nombreReporteJasper;
    }


    formularioValido(): boolean {
        if (this.estaVacio(this.formulario)) {
            return true;
        }
        if (this.formulario.invalid) {
            // this.limpiarMensajes();
            this.acumularmensajes = false;
            this.mostrarMensajeError('FILTROS DEL REPORTE REQUERIDOS');
        }
        return !this.formulario.invalid;
    }

    descargaPdf() {
        this.formatoexportar = 'pdf';
        if (!this.formularioValido()) {
            return;
        }
        this.componente.componentehijo[this.metododescargar]();
    }

    descargaExcel() {
        this.formatoexportar = 'xlsx';
        if (!this.formularioValido()) {
            return;
        }
        this.componente.componentehijo[this.metododescargar]();
    }

    onEvent(tipo, event) {
        console.log("beforePrintssss");
        event.preventDefault();
    }

    public generaReportePdfBase64(base64) {
        // Si el archivo es pdf se muestra en el visor, caso contrario se descarga
        if (this.formatoexportar === 'pdf') {
            this.bytesPdf = base64;
            // this.blobPdf = this.base64ToArrayBuffer(bytes);
            if (this.mostrarVisorDialogo) {
                this.mostrarDialogoGenerico = true;
            }
        }
    }

    /**
     * Método para obtener el byte del reporte.
     * @returns Un Observable que emite la respuesta de la solicitud HTTP.
     */
    public obtenerReporteByte(): Observable<any> {
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 0;
        this.rqMantenimiento.ctransaccion = 100;
        this.agregarparametrosgenerales();
        this.agregarParametrosCore();
        this.rqMantenimiento.mdatos.parametros = this.parametros;
        this.limpiarMensajes();
        const rqMan = this.getRequestMantenimiento();
        return this.appService.dtoServicios.ejecutarRestMantenimiento(rqMan, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API });
    }

    /**
     * Metodo para descargar directamente un reporte
     */
    public descargarReporte(cmod = 0, ctran = 100, msgexito = 'REPORTE GENERADO') {
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = cmod;
        this.rqMantenimiento.ctransaccion = ctran;


        this.agregarparametrosgenerales();
        this.agregarParametrosCore();
        this.rqMantenimiento.mdatos.parametros = this.parametros;

        if (!this.controlGrabar(true)) {
            // return;
        }
        this.limpiarMensajes();
        const rqMan = this.getRequestMantenimiento();
        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMan, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                // this.postCommitEntityBean(resp);
                this.limpiarMensajes();
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                this.enproceso = false;
                this.grabo = true;
                const bytes = resp.reportebyte;
                if (resp.cod === 'OK') {
                    this.mostrarDialogoEspecie = false;
                    const msgs = [];
                    msgs.push({ id: uuidv4(), severity: 'success', summary: msgexito });
                    this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                    if (!this.estaVacio(resp.nombreArchivo)) {
                        this.nombreArchivo = resp.nombreArchivo;
                    }
                    // Si el archivo es pdf se muestra en el visor, caso contrario se descarga
                    this.descargarBytes(bytes);
                } else {
                    return this.mostrarMensajeError("NO HAY DATOS");

                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.enproceso = false;
                this.grabo = false;
            }
            // finalizacion
        );
    }


    /**
     * Genera un reporte usando un enfoque observable.
     * @param cmod Codigo del modulo de la transacción.
     * @param ctran Codigo de la transacción.
     * @param msgexito Mensaje de éxito.
     * @returns Un Observable que emite el byte del reporte.
     */
    generaReporteCoreObservable(cmod = 0, ctran = 100, msgexito = 'REPORTE GENERADO'): Observable<any> {
        return new Observable<any>((observer) => {
            this.rqMantenimiento.CODMODULOORIGEN = this.mod;
            this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
            this.rqMantenimiento.cmodulo = cmod;
            this.rqMantenimiento.ctransaccion = ctran;

            this.agregarparametrosgenerales();
            this.agregarParametrosCore();

            //Campos obligatorios para la generacion del reporte
            this.rqMantenimiento.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
            this.rqMantenimiento.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.rqMantenimiento.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.rqMantenimiento.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.rqMantenimiento.parametros = this.parametros;

            if (!this.controlGrabar(true)) {
                // return;
            }

            this.limpiarMensajes();
            const rqMan = this.getRequestMantenimiento();
            this.appService.dtoServicios.ejecutarRestMantenimiento(rqMan, { tabindex: this.tabindex, absoluteurl: environment.ZIMA_REPORTE_API + '/reporte' })
                .subscribe({
                    next: (resp) => {
                        // this.postCommitEntityBean(resp);
                        this.limpiarMensajes();
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp?.data || resp, { muestraexito: false }); // solo presenta errores.
                        this.enproceso = false;
                        this.grabo = true;
                        const bytes = resp?.reportebyte;
                        if (resp?.cod === 'OK') {
                            this.mostrarDialogoEspecie = false;
                            if (!this.grabadolicitudFondos) {
                                this.grabadolicitudFondos = true;
                            }
                            const msgs = [];
                            msgs.push({ id: uuidv4(), severity: 'success', summary: msgexito });
                            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                            if (!this.estaVacio(resp.nombreArchivo)) {
                                this.nombreArchivo = resp.nombreArchivo;
                            }
                            // Si el archivo es pdf se muestra en el visor, caso contrario se descarga
                            if (this.formatoexportar === 'pdf') {
                                this.bytesPdf = bytes;
                                // this.blobPdf = this.base64ToArrayBuffer(bytes);
                                if (this.mostrarVisorDialogo) {
                                    this.mostrarDialogoGenerico = true;
                                }
                            } else {
                                this.descargarBytes(bytes);
                            }
                        } else {
                            return this.mostrarMensajeError("NO HAY DATOS");

                        }
                        observer.next(resp.reportebyte);
                        observer.complete();
                    },
                    error: error => {
                        let errorMessage: string;
                        if (typeof error === 'object' && error !== null && 'message' in error) {
                            // Si el error es un objeto con una propiedad 'message', usa esa propiedad
                            errorMessage = (error as { message: string }).message;
                        } else {
                            // Si no es ninguna de las anteriores, convierte error a cadena
                            errorMessage = String(error);
                        }

                        if (errorMessage.includes('Unknown Error')) {
                            this.mostrarMensajeError('ERROR DE CONEXIÓN AL SERVIDOR DE REPORTES.');
                        } else {
                            this.appService.dtoServicios.manejoError(this.tabid, error);
                        }

                        this.enproceso = false;
                        this.grabo = false;
                    }
                });
        });
    }
}
