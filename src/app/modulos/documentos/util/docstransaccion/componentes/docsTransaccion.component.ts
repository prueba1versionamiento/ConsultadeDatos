import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DocumentoAlfresco } from '../../documentoAlfresco';
import { environment } from 'src/environments/environment';
import { NgxImageCompressService } from 'ngx-image-compress';
import { Observable } from 'rxjs';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-docs-transaccion',
    templateUrl: 'docsTransaccion.html',
    standalone: false
})
export class DocsTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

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

    //sizeFileCustom: Recibe el tamaño del archivo en bytes
    @Input()
    sizeFileCustom: Number = null;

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

    public reemision: boolean = false;

    @Input()
    consumirClaseVerificarUltimoDoc: boolean = false;

    registrarNuevoDoc: boolean = false;

    // Esto es para que no envie el mantenimiento en la impresion de plazo 6-126
    ejecutaMantenimientoDocumentos: boolean = true;

    public mostrarOcultarBotonPorLista: boolean = false; //se ejecuta la condicion por defecto

    public mensajeNotFoundResults: String = 'No se han encontrado resultados';

    constructor(router: Router, appService: AppService, private imageCompress: NgxImageCompressService) {
        super(router, appService, 'TdocTipoRegistro', 'TDOCTRANSACCION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }


    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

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
                this.visualizarDocumento(this.lregistros[0])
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
     * Metodo que carga un archivo en memoria y lo convierte a base64
     * @param event Evento de carga de archivo
     * @param tdocreg Registro de tipo de documento
     *
     * */
    async listenerUpload(event, tdocreg) {
        const file = event.files[0];
        const compressedFile = await this.procesamientoArchivo(file);

        let doc: DocumentoAlfresco = this.buscarDocumentoAlfresco(tdocreg);
        if (doc == null && (!this.estaVacio(tdocreg.xpathdocumento) || !this.estaVacio(tdocreg.carchivo))) {
            doc = new DocumentoAlfresco(compressedFile.name, this.appService.dtoServicios.mradicacion.cusuario);
            doc.xPathLocation = tdocreg.xpathdocumento;
            //doc.carchivo = tdocreg.carchivo;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }
        if (doc == null) {
            doc = new DocumentoAlfresco(compressedFile.name, this.appService.dtoServicios.mradicacion.cusuario);
            doc.esnuevo = true;
            doc.cdocumento = tdocreg.pk;
            doc.csecuenciaparam = tdocreg.csecuenciaparam;
            doc.idrelacionado = tdocreg.idrelacionado;
            this.lAlfrescoDocuments.push(doc);
        }

        if (tdocreg.esnuevo == null || !tdocreg.esnuevo) {
            tdocreg.actualizar = true;
        }

        doc.nombre = file.name;
        this.nombreArchivoGeneral = file.name;
        doc.addCampo('fileextension', file.name.slice(file.name.lastIndexOf('.') + 1));

        this.convertirArchivoABase64(compressedFile, (base64Data) => {
            doc.archivobytes = base64Data.split('base64,')[1];
            doc.actualizadatos = true;
            this.mostrarMensajeSuccess('DOCUMENTO PRECARGADO');
        });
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

    public inicio() {
        this.rotacion = 0;
    }

    public next() {
        this.rotacion = this.rotacion + 90;
        if (this.rotacion === 360) {
            this.rotacion = 0;
        }
    }

    public previous() {
        if (this.rotacion === -360) {
            this.rotacion = 0;
        }
        this.rotacion = this.rotacion - 90;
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

    public visualizarDocumento(tdocreg: any) {
        const doc = this.buscarDocumentoAlfresco(tdocreg);

        let pathDoc = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;

        if (this.estaVacio(pathDoc) && (this.estaVacio(tdocreg.carchivo) || !this.estaVacio(doc))) {
            if (doc != null && doc.nombre.lastIndexOf('.pdf') < 0) {
                this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                return;
            }
            if (doc != null && doc.archivobytes != null) {
                this.pdfSrc = this.base64ToArrayBuffer(doc.archivobytes);
                this.mostrarDialogoVisor = true;
                return;
            }
            this.mostrarMensajeError('DOCUMENTO NO SUBIDO');
            return;
        }
        this.downloadDocumentByXPathLocation(tdocreg, doc, true);
    }

    public descargarDocumento(tdocreg: any) {
        const doc = this.buscarDocumentoAlfresco(tdocreg);
        if (doc != null && doc.archivobytes != null) {
            this.descargarBytes(doc.archivobytes, null, doc.nombre);
            return;
        }
        this.downloadDocumentByXPathLocation(tdocreg, doc, false);
    }

    public downloadDocumentByXPathLocation(tdocreg: any, doc: DocumentoAlfresco, esvisor: boolean, esdocproceso = false) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'downloadDocumentByXPathLocation';

        //Verificamos si esta almacenado en Aws S3
        rqConsulta.xPathLocation = (!this.estaVacio(tdocreg.almacenars3) && tdocreg.almacenars3) ? tdocreg.xpaths3 : tdocreg.xpathdocumento;
        rqConsulta.cdocumento = tdocreg.pk;

        if (doc == null) {
            rqConsulta.descargadocalfresco = true;
        }
        if (esvisor) {
            rqConsulta.convertir = true;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    if (resp.documentoalfresco != null) {
                        doc = new DocumentoAlfresco('', '');
                        doc = Object.assign(doc, resp.documentoalfresco);
                        doc.cdocumento = tdocreg.pk;
                        doc.csecuenciaparam = tdocreg.csecuenciaparam;
                        doc.idrelacionado = tdocreg.idrelacionado;
                        if (!esdocproceso) {
                            this.lAlfrescoDocuments.push(doc);
                        }
                    }

                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if ((doc != null && doc.nombre.lastIndexOf('.pdf') >= 0) || resp.convertido) {
                                if (esdocproceso) {
                                    doc.archivobytes = resp.documentodescargado;
                                }
                                this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                                this.mostrarDialogoVisor = true;
                            } else {
                                if (doc.nombre.lastIndexOf('.pdf') < 0) {
                                    this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                                    return;
                                }
                            }
                        } else {
                            this.descargarBytes(resp.documentodescargado, null, doc.nombre);
                        }
                    } else {
                        this.mostrarMensajeInfo('DOCUMENTO AUN NO DISPONIBLE EN EL GESTOR DOCUMENTAL');
                    }
                    const originalLength = this.lAlfrescoDocuments.length;
                    if (this.lAlfrescoDocuments.length >= originalLength) {
                        this.lAlfrescoDocuments.pop();
                    }
                    this.verificarMensaje();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
        //super.consultar();
    }

    public findCamposTipoDocumento() {
        this.lCamposTipoDocumento = [];
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'findCamposTipoDocumento';
        rqConsulta.csecuenciaparam = this.tdocregseleccionado.csecuenciaparam;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lCamposTipoDocumento = resp.lcampostipodocumento;
                    this.mostrarDialogoBusqueda = true;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public presentarBotonVisor(tdocreg: any): boolean {
        if (this.reemision) {
            return false;
        }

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

    public crearReporteDigital(tdocreg: any): void {
        this.genReporte.emit(tdocreg);
    }

    public verificarMensaje(): void {
        this.genReporte.emit({ consulta: true });
    }

    /**
     * Metodo que procesa el archivo para comprimirlo si es necesario
     * @param file Archivo a procesar
     * @returns Promise<File> Archivo procesado
     */
    async procesamientoArchivo(file: File): Promise<File> {
        const sizeLimitKB = environment.sizeLimitKB; //Limite de tamaño en KB
        if (file.type.startsWith('image/') && file.size > sizeLimitKB * 1024) {
            try {
                return await this.comprimirImagen(file);
            } catch (error) {
                console.error('Error compressing image:', error);
            }
        }
        return file;
    }

    /**
     * Metodo que comprime una imagen usando la libreria ngx-image-compress
     * @param file Archivo a comprimir
     * @returns Promise<File> Archivo comprimido
     */
    comprimirImagen(file: File): Promise<File> {

        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                console.warn('Size in bytes was:', this.imageCompress.byteCount(reader.result as string));
                this.imageCompress.compressFile(reader.result as string, -1, environment.escalaImagen, environment.calidadImagen).then(
                    compressedImage => {
                        //console.warn('compressedImage: ', compressedImage);
                        const blob = this.dataURItoBlob(compressedImage);
                        const compressedFile = new File([blob], file.name, { type: file.type });
                        console.warn(
                            'Size in bytes is now:',
                            this.imageCompress.byteCount(compressedImage)
                        );
                        resolve(compressedFile);
                    },
                    error => reject(error)
                );
            };
            reader.onerror = error => reject(error);
        });
    }

    /**
     * Metodo que convierte un dataURI a un Blob
     * @param dataURI DataURI a convertir
     * @returns Blob Blob generado
     * */
    dataURItoBlob(dataURI: string): Blob {
        const byteString = atob(dataURI.split(',')[1]);
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: mimeString });
    }

    /**
     * Metodo que convierte un archivo a base64
     * @param file Archivo a convertir
     * @param base64Data Funcion callback que recibe el archivo convertido a base64
     *
     */
    convertirArchivoABase64(file: File, callback: (base64Data: string) => void): void {
        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (eventend) => {
            callback((eventend.target as FileReader).result.toString());
        });
        fReaderBase64.readAsDataURL(file);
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

    public mostrarOcultarBotonSubirParam(tdocreg: any): boolean {
        return this.presentarBotonVisor(tdocreg);
    }
}
