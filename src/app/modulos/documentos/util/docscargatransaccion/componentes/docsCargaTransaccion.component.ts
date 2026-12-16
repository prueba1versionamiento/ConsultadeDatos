import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { DocsCompresionPdfComponent } from '../../docscompresionpdf/componentes/docsCompresionPdf.component';
import { Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-docs-carga-transaccion',
    templateUrl: 'docsCargaTransaccion.html',
    standalone: false
})
export class DocsCargaTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input() componenteprincipal: BaseComponent = null;

    @Input()
    mostrarSubir = false;

    @Input()
    mostrarDescargar = false;

    @Input()
    mostrarVer = false;

    @Input()
    cmodulodocs: Number = null;

    @Input()
    ctransacciondocs: Number = null;

    @Input()
    valoridrelacionado = null;

    @Input()
    generarReporte = false;

    @Input()
    labelReporte = "";

    @Input()
    mostrarConfirmacion = true;

    @Output() genReporte = new EventEmitter();

    public lCamposTipoDocumento = [];

    public lAlfrescoDocuments = [];

    public lAlfrescoDocumentosEncontrados = [];

    public mostrarDocsProceso = false;

    public mostrarDialogoVisor = false;

    public mostrarDialogoBusqueda = false;

    public esmodal = true;

    public esdocsporproducto = false;

    public validarequeridos = true;

    public tdocregseleccionado: any;

    public pdfSrc: any;

    public page = 1;

    public rotacion = 0;

    public esRequerido = true;

    public postQueryDocs = false;

    public disabledButtonPDF: boolean = false;

    @Input()
    consumirClaseVerificarUltimoDoc: boolean = false;

    registrarNuevoDoc: boolean = false;

    // Esto es para que no envie el mantenimiento en la impresion de plazo 6-126
    ejecutaMantenimientoDocumentos: boolean = true;

    public mostrarOcultarBotonPorLista: boolean = false; //se ejecuta la condicion por defecto

    public mensajeNotFoundResults: String = 'No se han encontrado resultados';

    //Seccion para el proceso de compresion de archivos pdf
    @ViewChildren(DocsCompresionPdfComponent) docsCompresionComponents: QueryList<DocsCompresionPdfComponent>;

    @Input() rutasDocumentos: any = [];

    //Variable que inyecta el porcentaje de ocmpresion para los pdfs
    porcentajeCompresion: string = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TdocTipoRegistro', 'TDOCTRANSACCION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }


    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia Consulta Catalogos *********************

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        if (this.mod === 3 && this.tran === 30) {
            const mfiltroident = {};
            mfiltroident['pk.codigo'] = 'VIGENCIADOCIDENTIFICACION';
            const consultaident = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroident, null);
            this.addConsultaCatalogos('VIGIDENTIFICACION', consultaident, null, null);

            const mfiltrofoto = {};
            mfiltrofoto['pk.codigo'] = 'VIGENCIADOCFOTO';
            const consultafoto = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrofoto, null);
            this.addConsultaCatalogos('VIGFOTO', consultafoto, null, null);

            const mfiltrofirma = {};
            mfiltrofirma['pk.codigo'] = 'VIGENCIADOCFIRMA';
            const consultafirma = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrofirma, null);
            this.addConsultaCatalogos('VIGFIRMA', consultafirma, null, null);

            const mfiltrosupa = {};
            mfiltrosupa['pk.codigo'] = 'VIGENCIADOCSUPA';
            const consultasupa = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrosupa, null);
            this.addConsultaCatalogos('VIGSUPA', consultasupa, null, null);

            const mfiltrofis = {};
            mfiltrofis['pk.codigo'] = 'VIGENCIADOCFISCALIA';
            const consultafis = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrofis, null);
            this.addConsultaCatalogos('VIGFISCALIA', consultafis, null, null);

            const mfiltrolc = {};
            mfiltrolc['pk.codigo'] = 'VIGENCIADOCLISTACONTROL';
            const consultalc = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrolc, null);
            this.addConsultaCatalogos('VIGLISTACONTROL', consultalc, null, null);

            const mfiltrojudi = {};
            mfiltrojudi['pk.codigo'] = 'VIGENCIADOCJUDICATURA';
            const consultajudi = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrojudi, null);
            this.addConsultaCatalogos('VIGJUDICATURA', consultajudi, null, null);

            const mfiltroaburo = {};
            mfiltroaburo['pk.codigo'] = 'VIGENCIADOCAUTBURO';
            const consultaaburo = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroaburo, null);
            this.addConsultaCatalogos('VIGAUTBURO', consultaaburo, null, null);

            const mfiltroaburocred = {};
            mfiltroaburocred['pk.codigo'] = 'VIGENCIADOCBUROCREDITO';
            const consultaburocred = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroaburocred, null);
            this.addConsultaCatalogos('VIGABUROCREDITO', consultaburocred, null, null);

            const mfiltrocivil = {};
            mfiltrocivil['pk.codigo'] = 'VIGENCIADOCREGCIVIL';
            const consultacivil = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltrocivil, null);
            this.addConsultaCatalogos('VIGREGCIVIL', consultacivil, null, null);

            const mfiltroserv = {};
            mfiltroserv['pk.codigo'] = 'VIGENCIADOCSERVBASICO';
            const consultaserv = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroserv, null);
            this.addConsultaCatalogos('VIGSERVBASICO', consultaserv, null, null);
        }

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }

        if (this.mod === 3 && this.tran === 30) {

            if (!this.estaVacio(resp.VIGIDENTIFICACION)) {
                this.mcampos.vigidentificacion = resp.VIGIDENTIFICACION.numero;
            }
            if (!this.estaVacio(resp.VIGFOTO)) {
                this.mcampos.vigfoto = resp.VIGFOTO.numero;
            }
            if (!this.estaVacio(resp.VIGFIRMA)) {
                this.mcampos.vigfirma = resp.VIGFIRMA.numero;
            }
            if (!this.estaVacio(resp.VIGSUPA)) {
                this.mcampos.vigsupa = resp.VIGSUPA.numero;
            }
            if (!this.estaVacio(resp.VIGFISCALIA)) {
                this.mcampos.vigfisc = resp.VIGFISCALIA.numero;
            }
            if (!this.estaVacio(resp.VIGLISTACONTROL)) {
                this.mcampos.viglc = resp.VIGLISTACONTROL.numero;
            }
            if (!this.estaVacio(resp.VIGJUDICATURA)) {
                this.mcampos.vigjudi = resp.VIGJUDICATURA.numero;
            }
            if (!this.estaVacio(resp.VIGAUTBURO)) {
                this.mcampos.vigautburo = resp.VIGAUTBURO.numero;
            }
            if (!this.estaVacio(resp.VIGABUROCREDITO)) {
                this.mcampos.vigburo = resp.VIGABUROCREDITO.numero;
            }
            if (!this.estaVacio(resp.VIGREGCIVIL)) {
                this.mcampos.vigcivil = resp.VIGREGCIVIL.numero;
            }
            if (!this.estaVacio(resp.VIGSERVBASICO)) {
                this.mcampos.vigserv = resp.VIGSERVBASICO.numero;
            }
        }
    }
    // Fin Consulta Catalogos *********************

    // Inicia CONSULTA *********************
    consultar() {
    }

    consultarDocumentos() {
        this.cargarTiposDocumetosRegistroParam();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lAlfrescoDocuments = [];
        super.postQueryEntityBean(resp);

        if (this.postQueryDocs && this.generarReporte && (this.componenteprincipal.docview || this.mostrarVer) && this.presentarBotonVisor(this.lregistros[0])) {
            setTimeout(() => {
                const componenteHijoCompresion = this.getListaComponentesCompresion();
                if (componenteHijoCompresion[0]) {
                    componenteHijoCompresion[0].visualizarDocumento(this.lregistros[0]);
                }
                this.postQueryDocs = false;
            }, 100);
        }
        if (!this.estaVacio(resp.registrarNuevoDoc)) {
            this.registrarNuevoDoc = resp.registrarNuevoDoc;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    // Overwrite para que no genere mantenimiento del componente y no se envie ineseriamente por los metodos de la libreria.
    getMantenimiento(posicion: number, esmonetario?: boolean, clasepadre?: string, campopadre?: string, campohijo?: string): Mantenimiento {
        if (!this.ejecutaMantenimientoDocumentos) return new Mantenimiento();
        return super.getMantenimiento(posicion);
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        const ldoctiporegistroprocesados = resp[this.alias + 'ldoctiporegistroprocesados'];
        // Actualiza la informacion de registros de tipo TdocTipoRegistro que se completo en el backend
        if (ldoctiporegistroprocesados != null && ldoctiporegistroprocesados.length > 0) {
            for (const i in ldoctiporegistroprocesados) {
                if (ldoctiporegistroprocesados.hasOwnProperty(i)) {
                    const itemreg = ldoctiporegistroprocesados[i];
                    this.registro = this.clone(itemreg);
                    // actualiza registros con los procesados
                    const lregistrosaux = [...this.lregistros];
                    if (this.registro.esnuevo && !this.existe(this.registro)) {
                        lregistrosaux.push(this.registro);
                    } else {
                        let indicereemplazo = null;
                        for (const idx in lregistrosaux) {
                            if (lregistrosaux.hasOwnProperty(idx)) {
                                const item = lregistrosaux[idx];
                                if (item.pk === this.registro.pk) {
                                    indicereemplazo = idx;
                                    break;
                                }
                            }
                        }
                        if (indicereemplazo != null) {
                            lregistrosaux[indicereemplazo] = this.registro;
                        }
                    }
                    this.lregistros = lregistrosaux;
                    // Actualiza los registros originales
                    this.lregistrosOriginales = JSON.parse(JSON.stringify(this.lregistros));
                }
            }
        }
        // Primero se cambia los registros originales en el paso anterior antes de hacer el poscommit
        this.postCommitEntityBean(resp, this.componenteprincipal.getDtoMantenimiento(this.alias));


        const lalfrescodocsnew = [];
        const lalfrescodocstoupload = resp[this.alias + 'lalfrescodocsuploaded'];
        if (lalfrescodocstoupload != null && lalfrescodocstoupload.length > 0) {
            for (const i in this.lAlfrescoDocuments) {
                if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
                    const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
                    let contiene = false;
                    for (const j in lalfrescodocstoupload) {
                        if (lalfrescodocstoupload.hasOwnProperty(j)) {
                            const docresp: DocumentoAlfresco = lalfrescodocstoupload[j];
                            if (doc.cdocumento === docresp.cdocumento) {
                                contiene = true;
                                const newdoc = Object.assign(doc, docresp);
                                lalfrescodocsnew.push(newdoc);
                                break;
                            }
                        }
                    }
                    if (!contiene) {
                        lalfrescodocsnew.push(doc);
                    }
                }
            }
            this.lAlfrescoDocuments = lalfrescodocsnew;
        }
    }

    private cargarTiposDocumetosRegistroParam() {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.cmodulodocs = this.cmodulodocs;
        rqConsulta.ctransacciondocs = this.ctransacciondocs;
        rqConsulta.valoridrelacionado = this.valoridrelacionado;
        rqConsulta.consumirClaseVerificarUltimoDoc = this.consumirClaseVerificarUltimoDoc;
        if (this.estaVacio(this.cmodulodocs)) {
            return;
        }

        // Para consultar documentos de registros existentes en el beanprincipal
        this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
        // rqConsulta['registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.lregistros[0] : null;
        rqConsulta['registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? {
            ...this.componenteprincipal.registro, mdatos: this.componenteprincipal.entityBean === 'ABSTRACT' ? null : (this.appService.estaVacio(this.componenteprincipal.lregistros[0].mdatos) ? this.componenteprincipal.registro.mdatos : this.componenteprincipal.lregistros[0].mdatos)
        } : null;
        //

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    resp[this.alias] = resp.DOCUMENTOSREGISTROPARAM;
                    this.postQuery(resp);
                },
                error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
        this.consumirClaseVerificarUltimoDoc = false;
    }

    /**
       *
       * Carga un archivo dado el tipo de archivo
       *
       * @param nombrearchivo Nombre del archivo con extension
       * @param archivobytesbase64 Archivo en string base 64
       * @param alftipodocumento Tipo de documento de alfresco
       */
    public actualizaCargarArchivo(nombrearchivo, archivobytesbase64, alftipodocumento) {
        if (this.estaVacio(archivobytesbase64)) {
            this.mostrarMensajeError("ARCHIVO REQUERIDO");
            return;
        }

        let tdocreg = null;
        for (const item of this.lregistros) {
            if (item.mdatos.alfctipodocumento == alftipodocumento) {
                tdocreg = item;
                break;
            }
        }

        if (tdocreg == null) {
            this.mostrarMensajeError("TIPO DE DOCUMENTO: [" + alftipodocumento + "] NO ENCONTRADO");
            return;
        }

        let doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(tdocreg);
        if (doc == null && (!this.estaVacio(tdocreg.xpathdocumento) || !this.estaVacio(tdocreg.carchivo))) {
            doc = new DocumentoAlfresco(nombrearchivo, this.appService.dtoServicios.mradicacion.cusuario);
            doc.xPathLocation = tdocreg.xpathdocumento;
            //doc.carchivo = tdocreg.carchivo;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }
        if (doc == null) {
            doc = new DocumentoAlfresco(nombrearchivo, this.appService.dtoServicios.mradicacion.cusuario);
            doc.esnuevo = true;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }

        if (tdocreg.esnuevo == null || !tdocreg.esnuevo) {
            tdocreg.actualizar = true;
        }

        doc.nombre = nombrearchivo;
        doc.addCampo('fileextension', nombrearchivo.substr(nombrearchivo.lastIndexOf('.') + 1));

        doc.archivobytes = archivobytesbase64;

        doc.actualizadatos = true;
        this.mostrarMensajeSuccess('DOCUMENTO PRECARGADO');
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

    public precommitDocumentos(rqMantenimiento: any): boolean {
        if (!this.ejecutaMantenimientoDocumentos) return true;
        this.acumularmensajes = false;
        if (this.validarequeridos) {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const item = this.lregistros[i];
                    const doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(item);
                    if (this.estaVacio(item.xpathdocumento) && this.estaVacio(item.carchivo)) {
                        if (item.esobligatorio != null && item.esobligatorio && doc == null ||
                            doc != null && (doc.actualizadatos == null || !doc.actualizadatos) && this.estaVacio(doc.xPathLocation) /*&& this.estaVacio(doc.carchivo)*/) {
                            this.mostrarMensajeError('ARCHIVO DE DOCUMENTO REQUERIDO: ' + item.mdatos['ntipodocumento']);
                            return false;
                        }
                        if (item.requiereverificacion != null && item.requiereverificacion && (item.estaverificado == null || !item.estaverificado)) {
                            this.mostrarMensajeError('SE REQUIERE LA VERIFICACIÓN DEL DOCUMENTO: ' + item.mdatos['ntipodocumento']);
                            return false;
                        }
                    }
                }
            }
        }

        const lalfrescodocstoupload = [];
        for (const i in this.lAlfrescoDocuments) {
            if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
                const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
                if (doc.actualizadatos != null && doc.actualizadatos) {
                    lalfrescodocstoupload.push(doc);
                }
            }
        }
        this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
        //rqMantenimiento[this.alias + 'registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.lregistros[0] : null;
        rqMantenimiento[this.alias + 'registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? {
            ...this.componenteprincipal.registro, mdatos: this.componenteprincipal.entityBean === 'ABSTRACT' ? null : (this.appService.estaVacio(this.componenteprincipal.registro.mdatos) ? this.componenteprincipal.lregistros[0].mdatos : this.componenteprincipal.registro.mdatos)
        } : null;
        rqMantenimiento[this.alias + 'lalfrescodocstouploadng'] = lalfrescodocstoupload;
        rqMantenimiento[this.alias + 'DOCSALIASREGISTRO'] = this.componenteprincipal.alias;
        rqMantenimiento[this.alias + 'valoridrelacionado'] = this.valoridrelacionado;
        rqMantenimiento['DOCSALIASTABLA'] = this.alias;

        return true;
    }

    public presentarBotonVisor(tdocreg: any): boolean {
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        let pathDoc = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;

        if (pathDoc != null || tdocreg.carchivo != null || doc != null || (doc != null && doc.archivobytes != null)) {
            return true;
        }
        return false;
    }

    public buscarDocumentoAlfresco(tdocreg: any): DocumentoAlfresco {
        for (const i in this.lAlfrescoDocuments) {
            if (this.lAlfrescoDocuments.hasOwnProperty(i)) {
                const doc: DocumentoAlfresco = this.lAlfrescoDocuments[i];
                if (doc.cdocumento === tdocreg.pk) {
                    return doc;
                }
            }
        }
        return null;
    }

    public crearReporte(): void {
        this.genReporte.emit();
    }

    consultarDocumentosObs() {
        this.cargarTiposDocumetosRegistroParamObservable();
    }

    public cargarTiposDocumetosRegistroParamObservable(): Observable<any> {
        return Observable.create(observer => {
            const rqConsulta: any = new Object();
            rqConsulta.CODMODULOORIGEN = this.mod;
            rqConsulta.CODTRANSACCIONORIGEN = this.tran;
            rqConsulta.cmodulo = '36';
            rqConsulta.ctransaccion = '50';
            rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
            rqConsulta.cmodulodocs = this.cmodulodocs;
            rqConsulta.ctransacciondocs = this.ctransacciondocs;
            rqConsulta.valoridrelacionado = this.valoridrelacionado;
            rqConsulta.consumirClaseVerificarUltimoDoc = this.consumirClaseVerificarUltimoDoc;
            if (this.estaVacio(this.cmodulodocs)) {
                observer.complete();
                return;
            }

            // Para consultar documentos de registros existentes en el beanprincipal
            this.componenteprincipal.registro.mdatos.nabstractbean = this.componenteprincipal.entityBean;
            rqConsulta['registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? {
                ...this.componenteprincipal.registro, mdatos: this.componenteprincipal.entityBean === 'ABSTRACT' ? null : (this.appService.estaVacio(this.componenteprincipal.lregistros[0].mdatos) ? this.componenteprincipal.registro.mdatos : this.componenteprincipal.lregistros[0].mdatos)
            } : null;

            this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
                .subscribe({
                    next: resp => {
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
                        if (resp.cod !== 'OK') {
                            return;
                        }
                        resp[this.alias] = resp.DOCUMENTOSREGISTROPARAM;
                        this.postQuery(resp);
                        observer.next(resp);
                    },
                    error: error => {
                        this.appService.dtoServicios.manejoError(this.tabid, error);
                        observer.error(error);
                    },
                    complete: () => {
                        this.consumirClaseVerificarUltimoDoc = false;
                    }
                });
        });
    }

    /**
     * Ejecuta el manteimiento de documentos usando el rq del componente principal y agrenado las rutas que ncesita para poder enviar al backend
     * @param event Evento que se ejecuta al dar click en el boton de mantenimiento
     * @param docsCompresionPdf Componente de compresion de archivos pdf
     */
    ejecutaMantenimientoDocumento(event: any, docsCompresionPdf) {
        const mantenimiento = super.getMantenimiento(1);
        let rqMantenimiento = {};
        rqMantenimiento[this.alias] = mantenimiento;
        rqMantenimiento['mdatos'] = { rutas: this.rutasDocumentos };
        docsCompresionPdf.ejecutarMantenimiento(rqMantenimiento, this.mod, this.tran);
    }


    ejecutaPostCommitDocumento(event: any) {
        this.postCommit(event);
        if (this.mod === 3 && this.tran === 30) {
            this.cargarTiposDocumetosRegistroParam();
        }
    }


    //Para manejar l;a reutilizacion del componente
    trackById(index: number, item: any): number {
        return item.id;
    }

    /**
     * Metodo que devuelve una lista de componentes hijos para poder usar sus metodos
     */
    getListaComponentesCompresion() {
        return this.docsCompresionComponents.toArray();
    }

    getPorcentajeCompresion() {
        return this.porcentajeCompresion;
    }

    obtenerDiasVigencia(item: any): number | null {
        if (this.estaVacio(item.fingreso)) {
            return 0;
        }

        const factual = new Date();
        const fechaIngreso = new Date(Number(item.fingreso));
        const diferenciaMs = factual.getTime() - fechaIngreso.getTime();
        const dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));

        const mapaVigencias: Record<number, keyof typeof this.mcampos> = {
            1: "vigidentificacion",
            2: "vigfoto",
            3: "vigfirma",
            172: "vigsupa",
            173: "vigfisc",
            174: "viglc",
            83: "vigjudi",
            175: "vigautburo",
            176: "vigburo",
            84: "vigcivil",
            85: "vigserv"
        };

        const campoVigencia = mapaVigencias[item.csecuenciaparam];
        return campoVigencia ? this.mcampos[campoVigencia] - dias : null;
    }

    obtenerEstadoVigencia(item: any) {
        const dias = this.obtenerDiasVigencia(item);
        const esValido = dias >= 0;
        return {
            color: esValido ? 'green' : 'red',
            mensaje: esValido
                ? !this.estaVacio(item.carchivo) || !this.estaVacio(item.xpaths3) ? `VÁLIDO QUEDAN (${dias}) DIAS` : ''
                : `VENCIDO CON (${Math.abs(dias)}) DIAS`
        };
    }
}
